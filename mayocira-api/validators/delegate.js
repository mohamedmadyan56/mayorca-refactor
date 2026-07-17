const { body } = require('express-validator');

const createRules = [
  body('code')
    .trim()
    .notEmpty().withMessage('Delegate code is required'),
  body('nameAr')
    .trim()
    .notEmpty().withMessage('Delegate name is required'),
  body('phoneEgypt')
    .optional()
    .trim(),
  body('phoneSaudi')
    .optional()
    .trim(),
  body('registrationStatus')
    .optional()
    .isIn(['غير مسجل', 'مسجل وغير مفعل', 'مسجل ومفعل']).withMessage('Invalid registration status'),
  body('registrationDate')
    .optional()
    .trim(),
  body('notes')
    .optional()
    .trim(),
];

const updateRules = [
  body('code')
    .optional()
    .trim()
    .notEmpty().withMessage('Delegate code cannot be empty'),
  body('nameAr')
    .optional()
    .trim()
    .notEmpty().withMessage('Delegate name cannot be empty'),
  body('phoneEgypt')
    .optional()
    .trim(),
  body('phoneSaudi')
    .optional()
    .trim(),
  body('registrationStatus')
    .optional()
    .isIn(['غير مسجل', 'مسجل وغير مفعل', 'مسجل ومفعل']).withMessage('Invalid registration status'),
  body('registrationDate')
    .optional()
    .trim(),
  body('notes')
    .optional()
    .trim(),
];

module.exports = { createRules, updateRules };
