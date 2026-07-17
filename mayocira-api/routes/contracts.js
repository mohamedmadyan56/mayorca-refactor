const router = require('express').Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const validate = require('../middleware/validate');
const { contractUpload } = require('../middleware/upload');
const { createRules, updateRules } = require('../validators/contract');
const { getAll, getById, create, update, delete: deleteContract } = require('../controllers/contractController');

router.get('/', auth, getAll);
router.get('/:id', auth, getById);
router.post('/', auth, adminOnly, contractUpload.single('contractFile'), validate(createRules), create);
router.put('/:id', auth, adminOnly, contractUpload.single('contractFile'), validate(updateRules), update);
router.delete('/:id', auth, adminOnly, deleteContract);

module.exports = router;
