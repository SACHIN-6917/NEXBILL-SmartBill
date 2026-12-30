const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: 403,
        code: 'FORBIDDEN',
        message: 'Forbidden: insufficient permissions. Contact your Admin.',
      });
    }

    return next();
  };
};

module.exports = roleMiddleware;
