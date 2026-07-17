const { body } = require('express-validator');

const permissionFields = ['reports', 'manifest', 'contracts', 'delegates', 'delegateProfile', 'flightRoutes', 'pilgrims', 'hajj', 'documents'];
const booleanFields = (feature) => {
  const actionMap = {
    reports: ['export', 'print'],
    manifest: ['export', 'print'],
    contracts: ['export', 'print', 'download'],
    delegates: ['export', 'print'],
    delegateProfile: ['export', 'print'],
    flightRoutes: ['export', 'print'],
    pilgrims: ['export'],
    hajj: ['print'],
    documents: ['download', 'upload'],
  };
  return actionMap[feature] || [];
};

const validatePermissions = (feature) => {
  const actions = booleanFields(feature);
  return body(`permissions.${feature}`)
    .optional()
    .isObject().withMessage(`permissions.${feature} must be an object`)
    .custom((value) => {
      for (const action of actions) {
        if (value[action] !== undefined && typeof value[action] !== 'boolean') {
          throw new Error(`permissions.${feature}.${action} must be a boolean`);
        }
      }
      const validKeys = new Set(actions);
      const extraKeys = Object.keys(value).filter(k => !validKeys.has(k));
      if (extraKeys.length > 0) {
        throw new Error(`Unexpected keys in permissions.${feature}: ${extraKeys.join(', ')}`);
      }
      return true;
    });
};

const createRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Employee name is required'),
  body('pin')
    .notEmpty().withMessage('PIN is required')
    .isLength({ min: 4, max: 20 }).withMessage('PIN must be 4-20 characters'),
  body('allowedDevices')
    .optional()
    .isArray(),
  body('allowedDevices.*.visitorId')
    .optional()
    .trim()
    .notEmpty().withMessage('visitorId is required'),
  body('allowedDevices.*.active')
    .optional()
    .isBoolean().withMessage('active must be boolean'),
  ...permissionFields.flatMap(validatePermissions),
];

const updateRules = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Employee name cannot be empty'),
  body('pin')
    .optional()
    .isLength({ min: 4, max: 20 }).withMessage('PIN must be 4-20 characters'),
  body('allowedDevices')
    .optional()
    .isArray(),
  body('allowedDevices.*.visitorId')
    .optional()
    .trim()
    .notEmpty().withMessage('visitorId is required'),
  body('allowedDevices.*.active')
    .optional()
    .isBoolean().withMessage('active must be boolean'),
  ...permissionFields.flatMap(validatePermissions),
];

module.exports = { createRules, updateRules };
