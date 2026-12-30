const db = require('../config/db');

const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      sku = null,
      hsn_sac_code,
      unit = 'PCS',
      sale_price,
      purchase_price = 0,
      current_stock = 0,
      reorder_level = 0,
    } = req.body;

    const { rows } = await db.query(
      `INSERT INTO products (name, sku, hsn_sac_code, unit, sale_price, purchase_price, current_stock, reorder_level)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, sku || null, hsn_sac_code, unit, sale_price, purchase_price, current_stock, reorder_level]
    );

    return res.status(201).json({ product: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A product with this SKU already exists' });
    }
    return next(err);
  }
};

const listProducts = async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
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
    if (search) {
      conditions.push(`(name ILIKE $${idx} OR COALESCE(sku, '') ILIKE $${idx} OR hsn_sac_code ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await db.query(`SELECT COUNT(*)::int AS total FROM products ${whereClause}`, params);
    const { rows } = await db.query(
      `SELECT * FROM products ${whereClause} ORDER BY id DESC LIMIT $${idx++} OFFSET $${idx}`,
      [...params, limit, offset]
    );

    return res.status(200).json({
      products: rows,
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

const getProductById = async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    return res.status(200).json({ product: rows[0] });
  } catch (err) {
    return next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const allowed = ['name', 'sku', 'hsn_sac_code', 'unit', 'sale_price', 'purchase_price', 'reorder_level', 'is_active'];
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
      `UPDATE products SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    return res.status(200).json({ product: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A product with this SKU already exists' });
    }
    return next(err);
  }
};

const deactivateProduct = async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'UPDATE products SET is_active = FALSE, updated_at = NOW() WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    return res.status(200).json({ product: rows[0] });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createProduct,
  listProducts,
  getProductById,
  updateProduct,
  deactivateProduct,
};
