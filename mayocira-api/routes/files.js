const router = require('express').Router();
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const ApiError = require('../utils/ApiError');

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

router.get('/:type/:filename', auth, (req, res, next) => {
  const allowedTypes = ['logos', 'contracts', 'documents'];
  if (!allowedTypes.includes(req.params.type)) {
    return next(new ApiError(400, 'INVALID_FILE_TYPE', 'Invalid file type'));
  }

  const resolved = path.resolve(UPLOAD_DIR, req.params.type, req.params.filename);

  if (!resolved.startsWith(path.resolve(UPLOAD_DIR))) {
    return next(new ApiError(400, 'INVALID_PATH', 'Invalid file path'));
  }

  if (!fs.existsSync(resolved)) {
    return next(new ApiError(404, 'FILE_NOT_FOUND', 'File not found'));
  }

  res.sendFile(resolved);
});

module.exports = router;
