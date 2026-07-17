const { body } = require('express-validator');

const createRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('Task title is required'),
  body('description')
    .optional()
    .trim(),
  body('priority')
    .optional()
    .trim(),
  body('category')
    .optional()
    .trim(),
  body('dueDate')
    .optional()
    .trim(),
  body('reminderDate')
    .optional()
    .trim(),
  body('reminderTime')
    .optional()
    .trim(),
  body('reminderOption')
    .optional()
    .trim(),
  body('completed')
    .optional()
    .isBoolean().withMessage('Completed must be a boolean'),
  body('createdBy')
    .optional()
    .isMongoId().withMessage('Invalid employee ID'),
];

const updateRules = [
  body('title')
    .optional()
    .trim()
    .notEmpty().withMessage('Task title cannot be empty'),
  body('description')
    .optional()
    .trim(),
  body('priority')
    .optional()
    .trim(),
  body('category')
    .optional()
    .trim(),
  body('dueDate')
    .optional()
    .trim(),
  body('reminderDate')
    .optional()
    .trim(),
  body('reminderTime')
    .optional()
    .trim(),
  body('reminderOption')
    .optional()
    .trim(),
  body('completed')
    .optional()
    .isBoolean().withMessage('Completed must be a boolean'),
  body('createdBy')
    .optional()
    .isMongoId().withMessage('Invalid employee ID'),
];

module.exports = { createRules, updateRules };
