const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const env = require('../config/env');

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!env.jwt.secret) {
      const err = new Error('JWT_SECRET is not configured');
      err.statusCode = 500;
      return next(err);
    }

    const { rows } = await db.query(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.is_active,
              u.failed_login_attempts, u.locked_until, u.must_change_password, r.name AS role
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.email = $1`,
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Invalid email or password',
      });
    }

    const user = rows[0];
    if (!user.is_active) {
      return res.status(403).json({
        status: 403,
        code: 'ACCOUNT_DEACTIVATED',
        message: 'Account is deactivated. Contact your Admin.',
      });
    }

    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      return res.status(403).json({
        status: 403,
        code: 'ACCOUNT_LOCKED',
        message: 'Account is temporarily locked due to repeated failed logins. Try again later.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const nextAttempts = (user.failed_login_attempts || 0) + 1;
      if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
        await db.query(
          `UPDATE users SET failed_login_attempts = $1, locked_until = NOW() + INTERVAL '${LOCK_MINUTES} minutes', updated_at = NOW() WHERE id = $2`,
          [nextAttempts, user.id]
        );
        return res.status(403).json({
          status: 403,
          code: 'ACCOUNT_LOCKED',
          message: `Account temporarily locked for ${LOCK_MINUTES} minutes after ${MAX_FAILED_ATTEMPTS} failed attempts.`,
        });
      }
      await db.query(
        'UPDATE users SET failed_login_attempts = $1, updated_at = NOW() WHERE id = $2',
        [nextAttempts, user.id]
      );
      return res.status(401).json({
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Invalid email or password',
      });
    }

    await db.query(
      'UPDATE users SET failed_login_attempts = 0, locked_until = NULL, updated_at = NOW() WHERE id = $1',
      [user.id]
    );

    const token = jwt.sign(
      { sub: user.id, role: user.role },
      env.jwt.secret,
      { expiresIn: env.jwt.expiresIn }
    );

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        must_change_password: Boolean(user.must_change_password),
      },
    });
  } catch (err) {
    return next(err);
  }
};

const me = async (req, res) => {
  return res.status(200).json({ user: req.user });
};

const changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;
    const { rows } = await db.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    if (rows.length === 0) {
      return res.status(404).json({ status: 404, code: 'NOT_FOUND', message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(current_password, rows[0].password_hash);
    if (!isMatch) {
      return res.status(400).json({
        status: 400,
        code: 'BAD_REQUEST',
        message: 'Current password is incorrect',
      });
    }

    const newHash = await bcrypt.hash(new_password, 10);
    await db.query(
      'UPDATE users SET password_hash = $1, must_change_password = FALSE, updated_at = NOW() WHERE id = $2',
      [newHash, req.user.id]
    );

    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (err) {
    return next(err);
  }
};

const register = async (req, res, next) => {
  try {
    const { full_name, email, password } = req.body;

    if (!env.jwt.secret) {
      const err = new Error('JWT_SECRET is not configured');
      err.statusCode = 500;
      return next(err);
    }

    const roleRes = await db.query("SELECT id FROM roles WHERE name = 'Staff'");
    if (roleRes.rows.length === 0) {
      return res.status(500).json({ status: 500, code: 'INTERNAL_ERROR', message: 'Staff role not seeded' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const { rows } = await db.query(
      `INSERT INTO users (role_id, full_name, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, email, is_active`,
      [roleRes.rows[0].id, full_name, email, passwordHash]
    );

    const user = { ...rows[0], role: 'Staff', must_change_password: false };
    const token = jwt.sign({ sub: user.id, role: user.role }, env.jwt.secret, { expiresIn: env.jwt.expiresIn });

    return res.status(201).json({ token, user });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        status: 409,
        code: 'CONFLICT',
        message: 'An account with this email already exists',
      });
    }
    return next(err);
  }
};

const oauthStart = (req, res) => {
  const provider = req.params.provider;
  const map = {
    google: process.env.GOOGLE_CLIENT_ID,
    apple: process.env.APPLE_CLIENT_ID,
    facebook: process.env.FACEBOOK_APP_ID,
  };

  if (!map[provider]) {
    return res.status(503).json({
      status: 503,
      code: 'OAUTH_NOT_CONFIGURED',
      message: `${provider.charAt(0).toUpperCase() + provider.slice(1)} OAuth is not configured yet. Add client credentials to backend .env.`,
    });
  }

  return res.status(200).json({ provider, configured: true });
};

module.exports = {
  login,
  register,
  oauthStart,
  me,
  changePassword,
};
