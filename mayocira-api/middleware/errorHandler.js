const logger = require('../utils/logger');
const { sendError } = require('../utils/response');
const ApiError = require('../utils/ApiError');

const errorHandler = (err, req, res, next) => {
  logger.error({
    requestId: req.id,
    message: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
  });

  if (err instanceof ApiError) {
    return sendError(res, err);
  }

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return sendError(
      res,
      new ApiError(400, 'VALIDATION_ERROR', 'Validation error', details)
    );
  }

  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return sendError(
      res,
      new ApiError(400, 'INVALID_ID', `Invalid ID: "${err.value}"`)
    );
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    const value = err.keyValue[field];
    return sendError(
      res,
      new ApiError(409, 'DUPLICATE_KEY', `"${value}" already exists in ${field}`)
    );
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return sendError(
      res,
      new ApiError(400, 'FILE_TOO_LARGE', `File size exceeds limit (${process.env.MAX_FILE_SIZE_MB}MB)`)
    );
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return sendError(
      res,
      new ApiError(400, 'UNEXPECTED_FILE', 'Unexpected file field')
    );
  }

  if (err.type === 'entity.parse.failed') {
    return sendError(
      res,
      new ApiError(400, 'INVALID_JSON', 'Invalid JSON in request body')
    );
  }

  const isDev = process.env.NODE_ENV === 'development';
  return sendError(
    res,
    new ApiError(
      500,
      'INTERNAL_ERROR',
      isDev ? err.message : 'An unexpected error occurred. Please try again.'
    )
  );
};

module.exports = errorHandler;
