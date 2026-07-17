const router = require('express').Router();
const { body, param } = require('express-validator');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const validate = require('../middleware/validate');
const { getAll, createFingerprint, toggleDeviceStatus } = require('../controllers/activityController');

router.get('/', auth, getAll);
router.post('/fingerprints', auth, createFingerprint);
router.patch(
  '/fingerprints/:id/status',
  auth,
  adminOnly,
  [param('id').isMongoId().withMessage('Invalid device ID')],
  validate,
  [body('isActive').isBoolean().withMessage('isActive must be a boolean')],
  validate,
  toggleDeviceStatus
);

module.exports = router;
