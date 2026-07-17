const { body } = require('express-validator');

const createRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Contract name is required'),
  body('city')
    .trim()
    .notEmpty().withMessage('City is required')
    .isIn(['مكة', 'المدينة']).withMessage('City must be مكة or المدينة'),
  body('contractNumber')
    .optional()
    .trim(),
  body('checkInDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Check-in date must be a valid date'),
  body('checkOutDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Check-out date must be a valid date'),
  body('notes')
    .optional()
    .trim(),
  body('isActive')
    .optional()
    .isBoolean().withMessage('isActive must be a boolean'),
  body('hotelName')
    .optional()
    .trim(),
  body('hotelAddress')
    .optional()
    .trim(),
  body('hotelPhone')
    .optional()
    .trim(),
  body('contactPerson')
    .optional()
    .trim(),
  body('totalRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('totalRooms must be a non-negative integer'),
  body('usedRoomsManual')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('usedRoomsManual must be a non-negative integer'),
  body('singleRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('singleRooms must be a non-negative integer'),
  body('doubleRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('doubleRooms must be a non-negative integer'),
  body('tripleRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('tripleRooms must be a non-negative integer'),
  body('quadRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('quadRooms must be a non-negative integer'),
  body('quintupleRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('quintupleRooms must be a non-negative integer'),
  body('sextupleRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('sextupleRooms must be a non-negative integer'),
];

const updateRules = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Contract name cannot be empty'),
  body('city')
    .optional()
    .trim()
    .isIn(['مكة', 'المدينة']).withMessage('City must be مكة or المدينة'),
  body('contractNumber')
    .optional()
    .trim(),
  body('checkInDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Check-in date must be a valid date'),
  body('checkOutDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Check-out date must be a valid date'),
  body('notes')
    .optional()
    .trim(),
  body('isActive')
    .optional()
    .isBoolean().withMessage('isActive must be a boolean'),
  body('hotelName')
    .optional()
    .trim(),
  body('hotelAddress')
    .optional()
    .trim(),
  body('hotelPhone')
    .optional()
    .trim(),
  body('contactPerson')
    .optional()
    .trim(),
  body('totalRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('totalRooms must be a non-negative integer'),
  body('usedRoomsManual')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('usedRoomsManual must be a non-negative integer'),
  body('singleRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('singleRooms must be a non-negative integer'),
  body('doubleRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('doubleRooms must be a non-negative integer'),
  body('tripleRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('tripleRooms must be a non-negative integer'),
  body('quadRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('quadRooms must be a non-negative integer'),
  body('quintupleRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('quintupleRooms must be a non-negative integer'),
  body('sextupleRooms')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('sextupleRooms must be a non-negative integer'),
];

module.exports = { createRules, updateRules };
