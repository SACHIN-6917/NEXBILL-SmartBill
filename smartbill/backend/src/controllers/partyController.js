const db = require('../config/db');

const createParty = async (req, res, next) => {
  try {
    const {
      name,
      type,
      gstin = null,
      state_code,
      phone = null,
      email = null,
      address = null,
    } = req.body;

    const { rows } = await db.query(
      `INSERT INTO parties (name, type, gstin, state_code, phone, email, address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, type, gstin || null, state_code, phone, email || null, address]
    );

    return res.status(201).json({ party: rows[0] });
  } catch (err) {
    return next(err);
  }
};

const listParties = async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    const type = (req.query.type || '').trim();
    const includeInactive = req.query.include_inactive === 'true';
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];
    let idx = 1;

    if (!includeInactive) {
      conditions.push('is_active = TRUE');
    }
    if (type && ['customer', 'supplier', 'both'].includes(type)) {
      conditions.push(`type = $${idx++}`);
      params.push(type);
    }
    if (search) {
      conditions.push(`(name ILIKE $${idx} OR COALESCE(gstin, '') ILIKE $${idx} OR COALESCE(phone, '') ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await db.query(`SELECT COUNT(*)::int AS total FROM parties ${whereClause}`, params);
    const { rows } = await db.query(
      `SELECT * FROM parties ${whereClause} ORDER BY id DESC LIMIT $${idx++} OFFSET $${idx}`,
      [...params, limit, offset]
    );

    return res.status(200).json({
      parties: rows,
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

const getPartyById = async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM parties WHERE id = $1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Party not found' });
    }
    return res.status(200).json({ party: rows[0] });
  } catch (err) {
    return next(err);
  }
};

const updateParty = async (req, res, next) => {
  try {
    const allowed = ['name', 'type', 'gstin', 'state_code', 'phone', 'email', 'address', 'is_active'];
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

    updates.push('updated_at = NOW()');
    values.push(req.params.id);

    const { rows } = await db.query(
      `UPDATE parties SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Party not found' });
    }

    return res.status(200).json({ party: rows[0] });
  } catch (err) {
    return next(err);
  }
};

const deactivateParty = async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'UPDATE parties SET is_active = FALSE, updated_at = NOW() WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Party not found' });
    }
    return res.status(200).json({ party: rows[0] });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createParty,
  listParties,
  getPartyById,
  updateParty,
  deactivateParty,
};
