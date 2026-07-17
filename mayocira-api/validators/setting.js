const { body } = require('express-validator');

const updateRules = [
  body('companyNameAr')
    .optional()
    .trim()
    .notEmpty().withMessage('Company name (Ar) cannot be empty'),
  body('companyNameEn')
    .optional()
    .trim()
    .notEmpty().withMessage('Company name (En) cannot be empty'),
  body('companyLogo')
    .optional()
    .trim(),
  body('brandingColor')
    .optional()
    .matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Invalid color format — use Hex (#RRGGBB)'),
  body('exportFormat')
    .optional()
    .isIn(['PDF', 'Excel']).withMessage('Export format must be PDF or Excel'),
  body('enableNotifications')
    .optional()
    .isBoolean().withMessage('enableNotifications must be a boolean'),
];

module.exports = { updateRules };
