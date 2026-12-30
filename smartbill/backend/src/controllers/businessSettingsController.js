const db = require('../config/db');

const getBusinessSettings = async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM business_settings ORDER BY id ASC LIMIT 1'
    );
    return res.status(200).json({ settings: rows[0] || null });
  } catch (err) {
    return next(err);
  }
};

const upsertBusinessSettings = async (req, res, next) => {
  try {
    const {
      business_name,
      gstin = null,
      state_code,
      address = null,
      phone = null,
      email = null,
      invoice_prefix = 'SB',
      financial_year_start_month = 4,
    } = req.body;

    const existing = await db.query('SELECT id FROM business_settings ORDER BY id ASC LIMIT 1');

    if (existing.rows.length === 0) {
      const { rows } = await db.query(
        `INSERT INTO business_settings
         (business_name, gstin, state_code, address, phone, email, invoice_prefix, financial_year_start_month)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [business_name, gstin || null, state_code, address, phone, email || null, invoice_prefix, financial_year_start_month]
      );
      return res.status(201).json({ settings: rows[0] });
    }

    const { rows } = await db.query(
      `UPDATE business_settings
       SET business_name = $1,
           gstin = $2,
           state_code = $3,
           address = $4,
           phone = $5,
           email = $6,
           invoice_prefix = $7,
           financial_year_start_month = $8,
           updated_at = NOW()
       WHERE id = $9
       RETURNING *`,
      [business_name, gstin || null, state_code, address, phone, email || null, invoice_prefix, financial_year_start_month, existing.rows[0].id]
    );

    return res.status(200).json({ settings: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'GSTIN already exists' });
    }
    return next(err);
  }
};

module.exports = {
  getBusinessSettings,
  upsertBusinessSettings,
};
