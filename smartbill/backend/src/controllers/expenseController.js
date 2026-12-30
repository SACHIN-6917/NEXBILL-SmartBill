const db = require('../config/db');

const listCategories = async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM expense_categories ORDER BY name ASC');
    return res.status(200).json({ categories: rows });
  } catch (err) {
    return next(err);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description = null } = req.body;
    const { rows } = await db.query(
      'INSERT INTO expense_categories (name, description) VALUES ($1, $2) RETURNING *',
      [name, description]
    );
    return res.status(201).json({ category: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Expense category already exists' });
    }
    return next(err);
  }
};

const createExpense = async (req, res, next) => {
  try {
    const { category_id, expense_date, amount, payment_mode = null, description = null } = req.body;

    const catRes = await db.query('SELECT id FROM expense_categories WHERE id = $1', [category_id]);
    if (catRes.rows.length === 0) {
      return res.status(404).json({ error: 'Expense category not found' });
    }

    const { rows } = await db.query(
      `INSERT INTO expenses (category_id, created_by, expense_date, amount, payment_mode, description)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [category_id, req.user.id, expense_date, amount, payment_mode, description]
    );
    return res.status(201).json({ expense: rows[0] });
  } catch (err) {
    return next(err);
  }
};

const listExpenses = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = (page - 1) * limit;
    const { from, to, category_id } = req.query;

    const conditions = [];
    const params = [];
    let idx = 1;

    if (from) {
      conditions.push(`e.expense_date >= $${idx++}::date`);
      params.push(from);
    }
    if (to) {
      conditions.push(`e.expense_date <= $${idx++}::date`);
      params.push(to);
    }
    if (category_id) {
      conditions.push(`e.category_id = $${idx++}`);
      params.push(parseInt(category_id, 10));
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const countRes = await db.query(`SELECT COUNT(*)::int AS total FROM expenses e ${whereClause}`, params);
    const { rows } = await db.query(
      `SELECT e.*, ec.name AS category_name
       FROM expenses e
       JOIN expense_categories ec ON ec.id = e.category_id
       ${whereClause}
       ORDER BY e.expense_date DESC, e.id DESC
       LIMIT $${idx++} OFFSET $${idx}`,
      [...params, limit, offset]
    );

    return res.status(200).json({
      expenses: rows,
      pagination: { page, limit, total: countRes.rows[0].total },
    });
  } catch (err) {
    return next(err);
  }
};

const getExpenseById = async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT e.*, ec.name AS category_name
       FROM expenses e
       JOIN expense_categories ec ON ec.id = e.category_id
       WHERE e.id = $1`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    return res.status(200).json({ expense: rows[0] });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listCategories,
  createCategory,
  createExpense,
  listExpenses,
  getExpenseById,
};
