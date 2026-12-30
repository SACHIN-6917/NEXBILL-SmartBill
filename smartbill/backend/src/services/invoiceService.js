const { pool } = require('../config/db');
const { calculateLineGst, toScaled, roundHalfUpTo2 } = require('./gstCalculationService');
const { applyStockMovement } = require('./stockService');
const { getFinancialYear, generateInvoiceNumber } = require('../utils/generateInvoiceNumber');

const createInvoice = async ({
  party_id,
  invoice_date,
  place_of_supply,
  invoice_number,
  notes = null,
  items,
  userId,
}) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const settingsRes = await client.query(
      'SELECT state_code, invoice_prefix, financial_year_start_month FROM business_settings ORDER BY id ASC LIMIT 1'
    );
    if (settingsRes.rows.length === 0) {
      const err = new Error('Business settings must be configured before creating invoices');
      err.statusCode = 400;
      throw err;
    }
    const settings = settingsRes.rows[0];

    const partyRes = await client.query(
      'SELECT id, state_code, is_active FROM parties WHERE id = $1',
      [party_id]
    );
    if (partyRes.rows.length === 0 || !partyRes.rows[0].is_active) {
      const err = new Error('Active party not found');
      err.statusCode = 404;
      throw err;
    }

    const effectivePlaceOfSupply = place_of_supply || partyRes.rows[0].state_code || settings.state_code;
    const financialYear = getFinancialYear(invoice_date, settings.financial_year_start_month);
    const finalInvoiceNumber =
      invoice_number || (await generateInvoiceNumber(client, settings.invoice_prefix, financialYear));

    let subtotalScaled = 0n;
    let cgstTotalScaled = 0n;
    let sgstTotalScaled = 0n;
    let igstTotalScaled = 0n;
    let grandTotalScaled = 0n;

    const computedItems = [];

    for (const item of items) {
      const prodRes = await client.query(
        'SELECT id, name, hsn_sac_code, sale_price, is_active FROM products WHERE id = $1 FOR UPDATE',
        [item.product_id]
      );
      if (prodRes.rows.length === 0 || !prodRes.rows[0].is_active) {
        const err = new Error(`Active product ${item.product_id} not found`);
        err.statusCode = 404;
        throw err;
      }
      const product = prodRes.rows[0];

      const rateRes = await client.query(
        `SELECT rate FROM gst_rates
         WHERE hsn_sac_code = $1
           AND effective_from <= $2::date
           AND (effective_to IS NULL OR effective_to >= $2::date)
         ORDER BY effective_from DESC
         LIMIT 1`,
        [product.hsn_sac_code, invoice_date]
      );
      if (rateRes.rows.length === 0) {
        const err = new Error(
          `No effective GST rate found for HSN/SAC ${product.hsn_sac_code} on ${invoice_date}`
        );
        err.statusCode = 400;
        throw err;
      }

      const gstRate = rateRes.rows[0].rate;
      const unitPrice = item.unit_price !== undefined ? item.unit_price : product.sale_price;
      const discount = item.discount || 0;

      const line = calculateLineGst({
        quantity: item.quantity,
        unitPrice,
        discount,
        gstRate,
        businessStateCode: settings.state_code,
        placeOfSupply: effectivePlaceOfSupply,
      });

      subtotalScaled += toScaled(line.taxable_value);
      cgstTotalScaled += toScaled(line.cgst_amount);
      sgstTotalScaled += toScaled(line.sgst_amount);
      igstTotalScaled += toScaled(line.igst_amount);
      grandTotalScaled += toScaled(line.total_amount);

      computedItems.push({
        product_id: product.id,
        quantity: item.quantity,
        unit_price: unitPrice,
        gst_rate: gstRate,
        ...line,
      });
    }

    const invRes = await client.query(
      `INSERT INTO invoices
       (invoice_number, financial_year, party_id, created_by, invoice_date, place_of_supply, status, subtotal, cgst_total, sgst_total, igst_total, grand_total, notes)
       VALUES ($1, $2, $3, $4, $5, $6, 'issued', $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        finalInvoiceNumber,
        financialYear,
        party_id,
        userId || null,
        invoice_date,
        effectivePlaceOfSupply,
        roundHalfUpTo2(subtotalScaled),
        roundHalfUpTo2(cgstTotalScaled),
        roundHalfUpTo2(sgstTotalScaled),
        roundHalfUpTo2(igstTotalScaled),
        roundHalfUpTo2(grandTotalScaled),
        notes,
      ]
    );
    const invoice = invRes.rows[0];

    const insertedItems = [];
    for (const ci of computedItems) {
      const itemRes = await client.query(
        `INSERT INTO invoice_items
         (invoice_id, product_id, quantity, unit_price, gst_rate, taxable_value, cgst_amount, sgst_amount, igst_amount, total_amount)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING *`,
        [
          invoice.id,
          ci.product_id,
          ci.quantity,
          ci.unit_price,
          ci.gst_rate,
          ci.taxable_value,
          ci.cgst_amount,
          ci.sgst_amount,
          ci.igst_amount,
          ci.total_amount,
        ]
      );
      insertedItems.push(itemRes.rows[0]);

      await applyStockMovement(client, {
        productId: ci.product_id,
        movementType: 'sale',
        quantity: -Math.abs(Number(ci.quantity)),
        sourceReference: `INV:${invoice.invoice_number}`,
        userId,
      });
    }

    await client.query('COMMIT');
    return { invoice, items: insertedItems };
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      const dupErr = new Error('Duplicate invoice number for this financial year');
      dupErr.statusCode = 409;
      throw dupErr;
    }
    throw err;
  } finally {
    client.release();
  }
};

const cancelInvoice = async ({ invoiceId, userId }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const invRes = await client.query(
      'SELECT * FROM invoices WHERE id = $1 FOR UPDATE',
      [invoiceId]
    );
    if (invRes.rows.length === 0) {
      const err = new Error('Invoice not found');
      err.statusCode = 404;
      throw err;
    }

    const invoice = invRes.rows[0];
    if (invoice.status === 'cancelled') {
      const err = new Error('Invoice is already cancelled');
      err.statusCode = 400;
      throw err;
    }

    const itemsRes = await client.query(
      'SELECT product_id, quantity FROM invoice_items WHERE invoice_id = $1',
      [invoiceId]
    );

    for (const item of itemsRes.rows) {
      await applyStockMovement(client, {
        productId: item.product_id,
        movementType: 'cancellation',
        quantity: Math.abs(Number(item.quantity)),
        sourceReference: `CANCEL:${invoice.invoice_number}`,
        userId,
      });
    }

    const updatedRes = await client.query(
      `UPDATE invoices SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [invoiceId]
    );

    await client.query('COMMIT');
    return updatedRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = {
  createInvoice,
  cancelInvoice,
};
