const db = require('../config/db');

const listSchemes = async (req, res, next) => {
  try {
    const includeInactive = req.query.include_inactive === 'true' && req.user.role === 'Admin';
    const whereClause = includeInactive ? '' : 'WHERE is_active = TRUE';
    const { rows } = await db.query(
      `SELECT id, title, summary, eligibility, official_url AS official_link, published_date AS last_verified_date, is_active, created_at, updated_at
       FROM schemes
       ${whereClause}
       ORDER BY published_date DESC NULLS LAST, id DESC`
    );
    return res.status(200).json({ schemes: rows });
  } catch (err) {
    return next(err);
  }
};

const createScheme = async (req, res, next) => {
  try {
    const { title, summary, eligibility = null, official_link, last_verified_date } = req.body;
    const { rows } = await db.query(
      `INSERT INTO schemes (title, summary, eligibility, official_url, published_date, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, title, summary, eligibility, official_url AS official_link, published_date AS last_verified_date, is_active, created_at`,
      [title, summary, eligibility, official_link, last_verified_date, req.user.id]
    );
    return res.status(201).json({ scheme: rows[0] });
  } catch (err) {
    return next(err);
  }
};

const updateScheme = async (req, res, next) => {
  try {
    const mapping = {
      title: 'title',
      summary: 'summary',
      eligibility: 'eligibility',
      official_link: 'official_url',
      last_verified_date: 'published_date',
      is_active: 'is_active',
    };

    const updates = [];
    const values = [];
    let idx = 1;

    for (const [bodyKey, colName] of Object.entries(mapping)) {
      if (req.body[bodyKey] !== undefined) {
        updates.push(`${colName} = $${idx++}`);
        values.push(req.body[bodyKey]);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    updates.push('updated_at = NOW()');
    values.push(req.params.id);

    const { rows } = await db.query(
      `UPDATE schemes SET ${updates.join(', ')} WHERE id = $${idx}
       RETURNING id, title, summary, eligibility, official_url AS official_link, published_date AS last_verified_date, is_active, updated_at`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Scheme not found' });
    }

    return res.status(200).json({ scheme: rows[0] });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listSchemes,
  createScheme,
  updateScheme,
};
