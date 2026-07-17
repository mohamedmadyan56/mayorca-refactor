const { body } = require('express-validator');

const loginRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required'),
  body('pin')
    .notEmpty().withMessage('PIN is required')
    .isLength({ min: 4, max: 20 }).withMessage('PIN must be 4-20 characters'),
];

const changePinRules = [
  body('currentPin')
    .notEmpty().withMessage('Current PIN is required'),
  body('newPin')
    .notEmpty().withMessage('New PIN is required')
    .isLength({ min: 4, max: 20 }).withMessage('New PIN must be 4-20 characters')
    .custom((value, { req }) => {
      if (value === req.body.currentPin) {
        throw new Error('New PIN must be different from current PIN');
      }
      return true;
    }),
];

module.exports = { loginRules, changePinRules };
