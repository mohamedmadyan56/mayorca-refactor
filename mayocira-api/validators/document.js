const { body } = require('express-validator');

const createRules = [
  body('documentType')
    .optional()
    .isIn(['Passport', 'Visa', 'Barcode', 'ID', 'General']).withMessage('Invalid document type'),
  body('pilgrimId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid pilgrim ID'),
];

const updateRules = [
  body('documentType')
    .optional()
    .isIn(['Passport', 'Visa', 'Barcode', 'ID', 'General']).withMessage('Invalid document type'),
  body('pilgrimId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid pilgrim ID'),
];

module.exports = { createRules, updateRules };
