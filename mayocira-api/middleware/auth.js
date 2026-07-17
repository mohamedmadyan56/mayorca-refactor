const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');

const auth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw ApiError.unauthorized('Please log in');
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      throw ApiError.unauthorized('Invalid Authorization format. Use: Bearer <token>');
    }

    const token = parts[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });

    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      throw ApiError.unauthorized('Session expired. Please log in again');
    }

    req.user = {
      id: decoded.sub,
      role: decoded.role,
      name: decoded.name,
      permissions: decoded.permissions || null,
    };

    next();
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }
    if (error.name === 'TokenExpiredError') {
      return next(ApiError.unauthorized('Session expired'));
    }
    if (error.name === 'JsonWebTokenError') {
      return next(ApiError.unauthorized('Invalid token'));
    }
    next(ApiError.unauthorized('Please log in'));
  }
};

module.exports = auth;
