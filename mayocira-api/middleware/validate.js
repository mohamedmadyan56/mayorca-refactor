const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

const validate = (validations) => {
  return async (req, res, next) => {
    for (const validation of validations) {
      await validation.run(req);
    }

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const details = errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
        value: err.value,
      }));

      return next(
        ApiError.badRequest('VALIDATION_ERROR', 'Invalid input data', details)
      );
    }

    if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
      for (const key of Object.keys(req.body)) {
        if (req.body[key] === '') req.body[key] = undefined;
      }
    }

    next();
  };
};

module.exports = validate;
