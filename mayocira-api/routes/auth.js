const router = require('express').Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { loginRules, changePinRules } = require('../validators/auth');
const { login, verify, getMe, changePin } = require('../controllers/authController');

router.post('/login', validate(loginRules), login);
router.get('/verify', auth, verify);
router.get('/me', auth, getMe);
router.post('/change-pin', auth, validate(changePinRules), changePin);

module.exports = router;
