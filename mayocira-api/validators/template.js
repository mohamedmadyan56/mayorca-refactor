const { body } = require('express-validator');

const createRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Template name is required'),
  body('config')
    .optional(),
];

const updateRules = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Template name cannot be empty'),
  body('config')
    .optional(),
];

module.exports = { createRules, updateRules };
