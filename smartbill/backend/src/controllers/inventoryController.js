const db = require('../config/db');
const { pool } = require('../config/db');
const { applyStockMovement } = require('../services/stockService');

const listInventory = async (req, res, next) => {
  try {
    const lowStockOnly = req.query.low_stock === 'true';
    const whereClause = lowStockOnly
      ? 'WHERE is_active = TRUE AND current_stock <= reorder_level'
      : 'WHERE is_active = TRUE';

    const { rows } = await db.query(
      `SELECT id, name, sku, hsn_sac_code, unit, current_stock, reorder_level,
              (current_stock <= reorder_level) AS is_low_stock
       FROM products
       ${whereClause}
       ORDER BY name ASC`
    );

    return res.status(200).json({ inventory: rows });
  } catch (err) {
    return next(err);
  }
};

const listMovements = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 30, 1), 100);
    const offset = (page - 1) * limit;

    const { rows } = await db.query(
      `SELECT sm.*, p.name AS product_name, u.full_name AS user_name
       FROM stock_movements sm
       JOIN products p ON p.id = sm.product_id
       LEFT JOIN users u ON u.id = sm.user_id
       ORDER BY sm.created_at DESC, sm.id DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return res.status(200).json({ movements: rows, pagination: { page, limit } });
  } catch (err) {
    return next(err);
  }
};

const adjustStock = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { product_id, quantity, reason } = req.body;

    await client.query('BEGIN');
    const movement = await applyStockMovement(client, {
      productId: product_id,
      movementType: 'adjustment',
      quantity,
      sourceReference: 'MANUAL_ADJUSTMENT',
      userId: req.user.id,
      notes: reason,
    });
    await client.query('COMMIT');

    return res.status(201).json({ movement });
  } catch (err) {
    await client.query('ROLLBACK');
    return next(err);
  } finally {
    client.release();
  }
};

module.exports = {
  listInventory,
  listMovements,
  adjustStock,
};
