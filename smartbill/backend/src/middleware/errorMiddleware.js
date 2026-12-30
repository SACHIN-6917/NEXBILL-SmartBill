const errorMiddleware = (err, req, res, next) => {
  const status = err.statusCode || err.status || 500;
  const codeMap = {
    400: 'BAD_REQUEST',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    429: 'RATE_LIMITED',
    500: 'INTERNAL_ERROR',
    503: 'SERVICE_UNAVAILABLE',
  };

  const code = err.code && typeof err.code === 'string' && !/^\d+$/.test(err.code)
    ? err.code
    : codeMap[status] || 'INTERNAL_ERROR';

  const message = status === 500 ? 'Internal server error' : err.message || 'Request failed';

  if (status === 500) {
    console.error(err);
  }

  res.status(status).json({
    status,
    code,
    message,
    ...(err.details ? { details: err.details } : {}),
  });
};

module.exports = errorMiddleware;
