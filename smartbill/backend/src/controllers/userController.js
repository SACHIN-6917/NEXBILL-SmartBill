const bcrypt = require('bcryptjs');
const db = require('../config/db');

const SALT_ROUNDS = 10;

const createUser = async (req, res, next) => {
  try {
    const { full_name, email, password, role } = req.body;

    const roleResult = await db.query('SELECT id FROM roles WHERE name = $1', [role]);
    if (roleResult.rows.length === 0) {
      return res.status(400).json({ error: `Role '${role}' does not exist` });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const { rows } = await db.query(
      `INSERT INTO users (role_id, full_name, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, email, is_active, created_at`,
      [roleResult.rows[0].id, full_name, email, passwordHash]
    );

    return res.status(201).json({
      user: {
        ...rows[0],
        role,
      },
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A user with this email already exists' });
    }
    return next(err);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT u.id, u.full_name, u.email, r.name AS role, u.is_active, u.created_at, u.updated_at
       FROM users u
       JOIN roles r ON r.id = u.role_id
       ORDER BY u.id ASC`
    );
    return res.status(200).json({ users: rows });
  } catch (err) {
    return next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id, 10);
    const { full_name, email, password, role, is_active } = req.body;

    const existing = await db.query('SELECT id FROM users WHERE id = $1', [userId]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updates = [];
    const values = [];
    let idx = 1;

    if (full_name !== undefined) {
      updates.push(`full_name = $${idx++}`);
      values.push(full_name);
    }
    if (email !== undefined) {
      updates.push(`email = $${idx++}`);
      values.push(email);
    }
    if (password !== undefined) {
      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
      updates.push(`password_hash = $${idx++}`);
      values.push(passwordHash);
    }
    if (role !== undefined) {
      const roleResult = await db.query('SELECT id FROM roles WHERE name = $1', [role]);
      if (roleResult.rows.length === 0) {
        return res.status(400).json({ error: `Role '${role}' does not exist` });
      }
      updates.push(`role_id = $${idx++}`);
      values.push(roleResult.rows[0].id);
    }
    if (is_active !== undefined) {
      updates.push(`is_active = $${idx++}`);
      values.push(is_active);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    updates.push(`updated_at = NOW()`);
    values.push(userId);

    await db.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${idx}`,
      values
    );

    const { rows } = await db.query(
      `SELECT u.id, u.full_name, u.email, r.name AS role, u.is_active, u.created_at, u.updated_at
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.id = $1`,
      [userId]
    );

    return res.status(200).json({ user: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A user with this email already exists' });
    }
    return next(err);
  }
};

const deactivateUser = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id, 10);

    if (req.user && req.user.id === userId) {
      return res.status(400).json({ error: 'You cannot deactivate your own account' });
    }

    const { rows } = await db.query(
      `UPDATE users
       SET is_active = FALSE, updated_at = NOW()
       WHERE id = $1
       RETURNING id, full_name, email, is_active, updated_at`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({ user: rows[0] });
  } catch (err) {
    return next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id, 10);
    const { temporary_password } = req.body;

    const existing = await db.query('SELECT id FROM users WHERE id = $1', [userId]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ status: 404, code: 'NOT_FOUND', message: 'User not found' });
    }

    const passwordHash = await bcrypt.hash(temporary_password, SALT_ROUNDS);
    await db.query(
      `UPDATE users
       SET password_hash = $1,
           must_change_password = TRUE,
           failed_login_attempts = 0,
           locked_until = NULL,
           updated_at = NOW()
       WHERE id = $2`,
      [passwordHash, userId]
    );

    return res.status(200).json({
      message: 'Password reset successfully. User must change password on next login.',
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createUser,
  listUsers,
  updateUser,
  deactivateUser,
  resetPassword,
};
