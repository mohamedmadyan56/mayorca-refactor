const { body } = require('express-validator');

const createRules = [
  body('tripCode')
    .trim()
    .notEmpty().withMessage('Trip code is required'),
  body('tripName')
    .trim()
    .notEmpty().withMessage('Trip name is required'),
  body('travelDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Travel date must be a valid date'),
  body('returnDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Return date must be a valid date'),
  body('status')
    .optional()
    .isIn(['مستقبلية', 'نشطة', 'مكتملة']).withMessage('Status must be مستقبلية, نشطة, or مكتملة'),
  body('flightRouteId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid flight route ID'),
  body('meccaContractId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid Mecca contract ID'),
  body('medinaContractId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid Medina contract ID'),
  body('makkahRoomsCount')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('Makkah rooms count must be a non-negative integer'),
  body('medinaRoomsCount')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('Medina rooms count must be a non-negative integer'),
  body('supervisorIds')
    .optional()
    .isArray().withMessage('Supervisor IDs must be an array'),
  body('supervisorIds.*')
    .optional()
    .isMongoId().withMessage('Each supervisor ID must be a valid MongoId'),
  body('notes')
    .optional()
    .trim(),
  body('chkVisas')
    .optional()
    .isBoolean().withMessage('chkVisas must be a boolean'),
  body('chkBarcodes')
    .optional()
    .isBoolean().withMessage('chkBarcodes must be a boolean'),
  body('chkFlights')
    .optional()
    .isBoolean().withMessage('chkFlights must be a boolean'),
  body('chkIdCards')
    .optional()
    .isBoolean().withMessage('chkIdCards must be a boolean'),
  body('chkFiles')
    .optional()
    .isBoolean().withMessage('chkFiles must be a boolean'),
];

const updateRules = [
  body('tripCode')
    .optional()
    .trim()
    .notEmpty().withMessage('Trip code cannot be empty'),
  body('tripName')
    .optional()
    .trim()
    .notEmpty().withMessage('Trip name cannot be empty'),
  body('travelDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Travel date must be a valid date'),
  body('returnDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Return date must be a valid date'),
  body('status')
    .optional()
    .isIn(['مستقبلية', 'نشطة', 'مكتملة']).withMessage('Status must be مستقبلية, نشطة, or مكتملة'),
  body('flightRouteId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid flight route ID'),
  body('meccaContractId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid Mecca contract ID'),
  body('medinaContractId')
    .optional({ values: 'falsy' })
    .isMongoId().withMessage('Invalid Medina contract ID'),
  body('makkahRoomsCount')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('Makkah rooms count must be a non-negative integer'),
  body('medinaRoomsCount')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 }).withMessage('Medina rooms count must be a non-negative integer'),
  body('supervisorIds')
    .optional()
    .isArray().withMessage('Supervisor IDs must be an array'),
  body('supervisorIds.*')
    .optional()
    .isMongoId().withMessage('Each supervisor ID must be a valid MongoId'),
  body('notes')
    .optional()
    .trim(),
  body('chkVisas')
    .optional()
    .isBoolean().withMessage('chkVisas must be a boolean'),
  body('chkBarcodes')
    .optional()
    .isBoolean().withMessage('chkBarcodes must be a boolean'),
  body('chkFlights')
    .optional()
    .isBoolean().withMessage('chkFlights must be a boolean'),
  body('chkIdCards')
    .optional()
    .isBoolean().withMessage('chkIdCards must be a boolean'),
  body('chkFiles')
    .optional()
    .isBoolean().withMessage('chkFiles must be a boolean'),
];

module.exports = { createRules, updateRules };
