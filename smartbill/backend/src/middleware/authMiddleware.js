const jwt = require('jsonwebtoken');
const env = require('../config/env');
const db = require('../config/db');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    if (!env.jwt.secret) {
      const err = new Error('JWT_SECRET is not configured');
      err.statusCode = 500;
      return next(err);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.jwt.secret);

    const { rows } = await db.query(
      `SELECT u.id, u.full_name, u.email, u.is_active, u.locked_until, u.must_change_password, r.name AS role
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.id = $1`,
      [decoded.sub]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'User account not found',
      });
    }

    const user = rows[0];
    if (!user.is_active) {
      return res.status(403).json({
        status: 403,
        code: 'ACCOUNT_DEACTIVATED',
        message: 'Your account has been deactivated. Contact your administrator.',
      });
    }

    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      return res.status(403).json({
        status: 403,
        code: 'ACCOUNT_LOCKED',
        message: 'Your account is temporarily locked due to repeated failed logins.',
      });
    }

    req.user = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      is_active: user.is_active,
      must_change_password: user.must_change_password,
      role: user.role,
    };
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 401,
        code: 'SESSION_EXPIRED',
        message: 'Your session has expired. Please sign in again.',
      });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Invalid authentication token',
      });
    }
    return next(err);
  }
};

module.exports = authMiddleware;
