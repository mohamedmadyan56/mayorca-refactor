const { body } = require('express-validator');

const createRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Applicant name is required'),
  body('nationalId')
    .optional()
    .trim(),
  body('phone')
    .optional()
    .trim(),
  body('lotteryStatus')
    .optional()
    .isIn(['قيد الانتظار', 'مقبول', 'مرفوض']).withMessage('Invalid lottery status'),
  body('visaStatus')
    .optional()
    .trim(),
  body('travelStatus')
    .optional()
    .trim(),
  body('accommodationStatus')
    .optional()
    .trim(),
  body('supplyStatus')
    .optional()
    .isIn(['لم يتم الدفع', 'تم الدفع']).withMessage('Invalid supply status'),
  body('relationshipType')
    .optional()
    .isIn(['مقدم الطلب', 'اب', 'ام', 'زوج', 'زوجة', 'اخ', 'اخت', 'ابن', 'ابنه', 'جد', 'جدة', 'حفيد', 'حفيدة', 'فاضي']).withMessage('Invalid relationship type'),
  body('linkageType')
    .optional()
    .trim(),
  body('notes')
    .optional()
    .trim(),
  body('delegateId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid delegate ID'),
  body('linkedToId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid linked applicant ID'),
];

const updateRules = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Applicant name cannot be empty'),
  body('nationalId')
    .optional()
    .trim(),
  body('phone')
    .optional()
    .trim(),
  body('lotteryStatus')
    .optional()
    .isIn(['قيد الانتظار', 'مقبول', 'مرفوض']).withMessage('Invalid lottery status'),
  body('visaStatus')
    .optional()
    .trim(),
  body('travelStatus')
    .optional()
    .trim(),
  body('accommodationStatus')
    .optional()
    .trim(),
  body('supplyStatus')
    .optional()
    .isIn(['لم يتم الدفع', 'تم الدفع']).withMessage('Invalid supply status'),
  body('relationshipType')
    .optional()
    .isIn(['مقدم الطلب', 'اب', 'ام', 'زوج', 'زوجة', 'اخ', 'اخت', 'ابن', 'ابنه', 'جد', 'جدة', 'حفيد', 'حفيدة', 'فاضي']).withMessage('Invalid relationship type'),
  body('linkageType')
    .optional()
    .trim(),
  body('notes')
    .optional()
    .trim(),
  body('delegateId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid delegate ID'),
  body('linkedToId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid linked applicant ID'),
];

module.exports = { createRules, updateRules };
