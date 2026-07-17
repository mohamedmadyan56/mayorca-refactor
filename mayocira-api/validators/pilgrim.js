const { body } = require('express-validator');

const createRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Pilgrim name is required'),
  body('gender')
    .optional()
    .isIn(['ذكر', 'أنثى']).withMessage('Gender must be ذكر or أنثى'),
  body('category')
    .optional()
    .isIn(['بالغ', 'طفل', 'رضيع']).withMessage('Category must be بالغ, طفل, or رضيع'),
  body('phone')
    .optional()
    .trim(),
  body('passportNumber')
    .optional()
    .trim(),
  body('passportType')
    .optional()
    .isIn(['لم يتم الاستلام', 'أصل', 'صورة', '']).withMessage('Invalid passport type'),
  body('hasImage')
    .optional()
    .isIn(['لا', 'نعم']).withMessage('hasImage must be لا or نعم'),
  body('visaStatus')
    .optional()
    .isIn(['مطلوب', 'تم', 'غير مطلوب', 'قيد التنفيذ']).withMessage('Invalid visa status'),
  body('travelPermit')
    .optional()
    .isIn(['قيد التنفيذ', 'تم', 'غير مطلوب']).withMessage('Invalid travel permit status'),
  body('barcodeStatus')
    .optional()
    .isIn(['مطلوب', 'تم', 'غير مطلوب']).withMessage('Invalid barcode status'),
  body('idCardStatus')
    .optional()
    .isIn(['غير تم', 'تم']).withMessage('Invalid ID card status'),
  body('hotelNames')
    .optional()
    .isArray().withMessage('hotelNames must be an array'),
  body('tripId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid trip ID'),
  body('delegateId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid delegate ID'),
  body('groupId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid group ID'),
];

const updateRules = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Pilgrim name cannot be empty'),
  body('gender')
    .optional()
    .isIn(['ذكر', 'أنثى']).withMessage('Gender must be ذكر or أنثى'),
  body('category')
    .optional()
    .isIn(['بالغ', 'طفل', 'رضيع']).withMessage('Category must be بالغ, طفل, or رضيع'),
  body('phone')
    .optional()
    .trim(),
  body('passportNumber')
    .optional()
    .trim(),
  body('passportType')
    .optional()
    .isIn(['لم يتم الاستلام', 'أصل', 'صورة', '']).withMessage('Invalid passport type'),
  body('hasImage')
    .optional()
    .isIn(['لا', 'نعم']).withMessage('hasImage must be لا or نعم'),
  body('visaStatus')
    .optional()
    .isIn(['مطلوب', 'تم', 'غير مطلوب', 'قيد التنفيذ']).withMessage('Invalid visa status'),
  body('travelPermit')
    .optional()
    .isIn(['قيد التنفيذ', 'تم', 'غير مطلوب']).withMessage('Invalid travel permit status'),
  body('barcodeStatus')
    .optional()
    .isIn(['مطلوب', 'تم', 'غير مطلوب']).withMessage('Invalid barcode status'),
  body('idCardStatus')
    .optional()
    .isIn(['غير تم', 'تم']).withMessage('Invalid ID card status'),
  body('hotelNames')
    .optional()
    .isArray().withMessage('hotelNames must be an array'),
  body('tripId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid trip ID'),
  body('delegateId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid delegate ID'),
  body('groupId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid group ID'),
];

module.exports = { createRules, updateRules };
