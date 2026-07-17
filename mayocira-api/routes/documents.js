const router = require('express').Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const validate = require('../middleware/validate');
const { documentUpload } = require('../middleware/upload');
const { createRules, updateRules } = require('../validators/document');
const { getAll, getById, upload, createFromBase64, update, delete: deleteDocument } = require('../controllers/documentController');

router.get('/', auth, getAll);
router.get('/:id', auth, getById);
router.post('/', auth, adminOnly, validate(createRules), createFromBase64);
router.post('/upload', auth, adminOnly, documentUpload.single('file'), validate(createRules), upload);
router.put('/:id', auth, adminOnly, documentUpload.single('file'), validate(updateRules), update);
router.delete('/:id', auth, adminOnly, deleteDocument);

module.exports = router;
