const db = require('../config/db');
const invoiceService = require('../services/invoiceService');

const createInvoice = async (req, res, next) => {
  try {
    const result = await invoiceService.createInvoice({
      ...req.body,
      userId: req.user.id,
    });
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
};

const listInvoices = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = (page - 1) * limit;
    const status = (req.query.status || '').trim();

    const conditions = [];
    const params = [];
    let idx = 1;

    if (status && ['issued', 'cancelled'].includes(status)) {
      conditions.push(`i.status = $${idx++}`);
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const countRes = await db.query(`SELECT COUNT(*)::int AS total FROM invoices i ${whereClause}`, params);
    const { rows } = await db.query(
      `SELECT i.*, p.name AS party_name
       FROM invoices i
       JOIN parties p ON p.id = i.party_id
       ${whereClause}
       ORDER BY i.invoice_date DESC, i.id DESC
       LIMIT $${idx++} OFFSET $${idx}`,
      [...params, limit, offset]
    );

    return res.status(200).json({
      invoices: rows,
      pagination: { page, limit, total: countRes.rows[0].total },
    });
  } catch (err) {
    return next(err);
  }
};

const getInvoiceById = async (req, res, next) => {
  try {
    const invRes = await db.query(
      `SELECT i.*, p.name AS party_name, p.gstin AS party_gstin
       FROM invoices i
       JOIN parties p ON p.id = i.party_id
       WHERE i.id = $1`,
      [req.params.id]
    );
    if (invRes.rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const itemsRes = await db.query(
      `SELECT ii.*, pr.name AS product_name, pr.hsn_sac_code
       FROM invoice_items ii
       JOIN products pr ON pr.id = ii.product_id
       WHERE ii.invoice_id = $1
       ORDER BY ii.id ASC`,
      [req.params.id]
    );

    return res.status(200).json({ invoice: invRes.rows[0], items: itemsRes.rows });
  } catch (err) {
    return next(err);
  }
};

const cancelInvoice = async (req, res, next) => {
  try {
    const invoice = await invoiceService.cancelInvoice({
      invoiceId: parseInt(req.params.id, 10),
      userId: req.user.id,
    });
    return res.status(200).json({ invoice });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createInvoice,
  listInvoices,
  getInvoiceById,
  cancelInvoice,
};
