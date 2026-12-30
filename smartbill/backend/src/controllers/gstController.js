const db = require('../config/db');

const createGstRate = async (req, res, next) => {
  try {
    const {
      hsn_sac_code,
      rate,
      effective_from,
      effective_to = null,
      source_note,
    } = req.body;

    if (effective_to && effective_to < effective_from) {
      return res.status(400).json({ error: 'effective_to cannot be earlier than effective_from' });
    }

    const { rows } = await db.query(
      `INSERT INTO gst_rates (hsn_sac_code, rate, effective_from, effective_to, source_note)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [hsn_sac_code, rate, effective_from, effective_to || null, source_note]
    );

    return res.status(201).json({ gst_rate: rows[0] });
  } catch (err) {
    if (err.code === '23P01') {
      return res.status(409).json({
        error: 'GST rate period overlaps with an existing rate for this HSN/SAC code',
      });
    }
    return next(err);
  }
};

const listGstRates = async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];
    let idx = 1;

    if (search) {
      conditions.push(`(hsn_sac_code ILIKE $${idx} OR source_note ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await db.query(`SELECT COUNT(*)::int AS total FROM gst_rates ${whereClause}`, params);
    const { rows } = await db.query(
      `SELECT * FROM gst_rates ${whereClause} ORDER BY hsn_sac_code ASC, effective_from DESC LIMIT $${idx++} OFFSET $${idx}`,
      [...params, limit, offset]
    );

    return res.status(200).json({
      gst_rates: rows,
      pagination: {
        page,
        limit,
        total: countRes.rows[0].total,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const getGstRateById = async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM gst_rates WHERE id = $1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'GST rate not found' });
    }
    return res.status(200).json({ gst_rate: rows[0] });
  } catch (err) {
    return next(err);
  }
};

const updateGstRate = async (req, res, next) => {
  try {
    const allowed = ['hsn_sac_code', 'rate', 'effective_from', 'effective_to', 'source_note'];
    const updates = [];
    const values = [];
    let idx = 1;

    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = $${idx++}`);
        values.push(req.body[field] === '' ? null : req.body[field]);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    values.push(req.params.id);

    const { rows } = await db.query(
      `UPDATE gst_rates SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'GST rate not found' });
    }

    return res.status(200).json({ gst_rate: rows[0] });
  } catch (err) {
    if (err.code === '23P01') {
      return res.status(409).json({
        error: 'GST rate period overlaps with an existing rate for this HSN/SAC code',
      });
    }
    if (err.code === '23514') {
      return res.status(400).json({ error: 'effective_to cannot be earlier than effective_from' });
    }
    return next(err);
  }
};

module.exports = {
  createGstRate,
  listGstRates,
  getGstRateById,
  updateGstRate,
};
