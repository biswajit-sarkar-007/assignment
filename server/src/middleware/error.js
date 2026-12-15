const AppError = require('../utils/AppError');

const errorHandler = (err, req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
  }

  if (err.name === 'ValidationError') {
    const errors = {};
    for (const [key, val] of Object.entries(err.errors || {})) {
      errors[key] = val.message;
    }
    const firstMsg = Object.values(errors)[0] || 'Validation failed';
    return res.status(400).json({ message: firstMsg, errors });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format' });
  }

  if (err.code === 11000) {
    const keys = Object.keys(err.keyPattern || {});
    if (keys.includes('sku')) {
      return res.status(400).json({ message: 'SKU already exists' });
    }
    if (keys.includes('email')) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    return res.status(400).json({ message: 'Duplicate value already exists' });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  const payload = { message: 'Internal server error' };
  if (process.env.NODE_ENV === 'development') {
    payload.stack = err.stack;
  }
  return res.status(500).json(payload);
};

module.exports = errorHandler;
