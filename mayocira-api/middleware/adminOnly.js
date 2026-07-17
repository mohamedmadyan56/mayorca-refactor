const ApiError = require('../utils/ApiError');

const adminOnly = (req, res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized());
  }

  if (req.user.role !== 'admin') {
    return next(ApiError.forbidden('Admin access only'));
  }

  next();
};

module.exports = adminOnly;
