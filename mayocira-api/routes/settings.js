const router = require('express').Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const validate = require('../middleware/validate');
const { updateRules } = require('../validators/setting');
const { get, update } = require('../controllers/settingController');

router.get('/', auth, get);
router.put('/', auth, adminOnly, validate(updateRules), update);

module.exports = router;
