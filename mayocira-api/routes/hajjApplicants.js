const router = require('express').Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const validate = require('../middleware/validate');
const { createRules, updateRules } = require('../validators/hajjApplicant');
const { getAll, getById, create, update, delete: deleteApplicant } = require('../controllers/hajjApplicantController');

router.get('/', auth, getAll);
router.get('/:id', auth, getById);
router.post('/', auth, adminOnly, validate(createRules), create);
router.put('/:id', auth, adminOnly, validate(updateRules), update);
router.delete('/:id', auth, adminOnly, deleteApplicant);

module.exports = router;
