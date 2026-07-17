const router = require('express').Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const validate = require('../middleware/validate');
const { body } = require('express-validator');
const { getAll, getById, create, update, delete: deleteGroup } = require('../controllers/groupController');

const groupRules = [
  body('name').notEmpty().withMessage('Group name is required'),
  body('notes').optional().isString(),
];

router.get('/', auth, getAll);
router.get('/:id', auth, getById);
router.post('/', auth, adminOnly, validate(groupRules), create);
router.put('/:id', auth, adminOnly, validate(groupRules), update);
router.delete('/:id', auth, adminOnly, deleteGroup);

module.exports = router;
