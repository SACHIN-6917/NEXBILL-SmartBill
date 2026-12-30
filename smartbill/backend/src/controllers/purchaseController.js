const db = require('../config/db');
const { pool } = require('../config/db');
const { calculateLineGst, toScaled, roundHalfUpTo2 } = require('../services/gstCalculationService');
const { applyStockMovement } = require('../services/stockService');

const createPurchase = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { bill_number, party_id, purchase_date, notes = null, items } = req.body;

    await client.query('BEGIN');

    const settingsRes = await client.query(
      'SELECT state_code FROM business_settings ORDER BY id ASC LIMIT 1'
    );
    if (settingsRes.rows.length === 0) {
      const err = new Error('Business settings must be configured before recording purchases');
      err.statusCode = 400;
      throw err;
    }
    const businessStateCode = settingsRes.rows[0].state_code;

    const partyRes = await client.query(
      'SELECT id, state_code, is_active FROM parties WHERE id = $1',
      [party_id]
    );
    if (partyRes.rows.length === 0 || !partyRes.rows[0].is_active) {
      const err = new Error('Active supplier party not found');
      err.statusCode = 404;
      throw err;
    }
    const supplierStateCode = partyRes.rows[0].state_code;

    let subtotalScaled = 0n;
    let cgstTotalScaled = 0n;
    let sgstTotalScaled = 0n;
    let igstTotalScaled = 0n;
    let grandTotalScaled = 0n;
    const computedItems = [];

    for (const item of items) {
      const prodRes = await client.query(
        'SELECT id, hsn_sac_code, purchase_price, is_active FROM products WHERE id = $1 FOR UPDATE',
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
        [product.hsn_sac_code, purchase_date]
      );
      const gstRate = rateRes.rows.length > 0 ? rateRes.rows[0].rate : 0;
      const unitPrice = item.unit_price !== undefined ? item.unit_price : product.purchase_price;
      const discount = item.discount || 0;

      const line = calculateLineGst({
        quantity: item.quantity,
        unitPrice,
        discount,
        gstRate,
        businessStateCode,
        placeOfSupply: supplierStateCode,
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
        itc_status: item.itc_status || 'eligible',
        ...line,
      });
    }

    const purRes = await client.query(
      `INSERT INTO purchases
       (bill_number, party_id, created_by, purchase_date, subtotal, cgst_total, sgst_total, igst_total, grand_total, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        bill_number,
        party_id,
        req.user.id,
        purchase_date,
        roundHalfUpTo2(subtotalScaled),
        roundHalfUpTo2(cgstTotalScaled),
        roundHalfUpTo2(sgstTotalScaled),
        roundHalfUpTo2(igstTotalScaled),
        roundHalfUpTo2(grandTotalScaled),
        notes,
      ]
    );
    const purchase = purRes.rows[0];

    const insertedItems = [];
    for (const ci of computedItems) {
      const itemRes = await client.query(
        `INSERT INTO purchase_items
         (purchase_id, product_id, quantity, unit_price, gst_rate, taxable_value, cgst_amount, sgst_amount, igst_amount, total_amount, itc_status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING *`,
        [
          purchase.id,
          ci.product_id,
          ci.quantity,
          ci.unit_price,
          ci.gst_rate,
          ci.taxable_value,
          ci.cgst_amount,
          ci.sgst_amount,
          ci.igst_amount,
          ci.total_amount,
          ci.itc_status,
        ]
      );
      insertedItems.push(itemRes.rows[0]);

      await applyStockMovement(client, {
        productId: ci.product_id,
        movementType: 'purchase',
        quantity: Math.abs(Number(ci.quantity)),
        sourceReference: `PUR:${purchase.bill_number}`,
        userId: req.user.id,
      });
    }

    await client.query('COMMIT');
    return res.status(201).json({ purchase, items: insertedItems });
  } catch (err) {
    await client.query('ROLLBACK');
    return next(err);
  } finally {
    client.release();
  }
};

const listPurchases = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = (page - 1) * limit;

    const countRes = await db.query('SELECT COUNT(*)::int AS total FROM purchases');
    const { rows } = await db.query(
      `SELECT pu.*, p.name AS party_name
       FROM purchases pu
       JOIN parties p ON p.id = pu.party_id
       ORDER BY pu.purchase_date DESC, pu.id DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return res.status(200).json({
      purchases: rows,
      pagination: { page, limit, total: countRes.rows[0].total },
    });
  } catch (err) {
    return next(err);
  }
};

const getPurchaseById = async (req, res, next) => {
  try {
    const purRes = await db.query(
      `SELECT pu.*, p.name AS party_name
       FROM purchases pu
       JOIN parties p ON p.id = pu.party_id
       WHERE pu.id = $1`,
      [req.params.id]
    );
    if (purRes.rows.length === 0) {
      return res.status(404).json({ error: 'Purchase not found' });
    }

    const itemsRes = await db.query(
      `SELECT pi.*, pr.name AS product_name, pr.hsn_sac_code
       FROM purchase_items pi
       JOIN products pr ON pr.id = pi.product_id
       WHERE pi.purchase_id = $1
       ORDER BY pi.id ASC`,
      [req.params.id]
    );

    return res.status(200).json({ purchase: purRes.rows[0], items: itemsRes.rows });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createPurchase,
  listPurchases,
  getPurchaseById,
};
