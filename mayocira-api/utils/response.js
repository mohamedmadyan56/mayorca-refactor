const sendSuccess = (res, data, pagination = null, statusCode = 200) => {
  const body = { success: true, data };
  if (pagination) body.pagination = pagination;
  return res.status(statusCode).json(body);
};

const sendError = (res, err) => {
  const statusCode = err.statusCode || 500;
  const body = {
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'An unexpected error occurred',
    },
  };
  if (err.details && Array.isArray(err.details) && err.details.length > 0) {
    body.error.details = err.details;
  }
  return res.status(statusCode).json(body);
};

module.exports = { sendSuccess, sendError };
