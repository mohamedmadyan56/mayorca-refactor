const fs = require('fs');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const ApiError = require('../utils/ApiError');

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const MAX_FILE_SIZE = (process.env.MAX_FILE_SIZE_MB || 20) * 1024 * 1024;

// Ensure upload subdirectories exist
['logos', 'contracts', 'documents'].forEach(dir => {
  const dirPath = path.join(UPLOAD_DIR, dir);
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
});

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const DOCUMENT_TYPES = [
  ...IMAGE_TYPES,
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
];

const logoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(UPLOAD_DIR, 'logos'));
  },
  filename: (req, file, cb) => {
    cb(null, `${uuidv4()}.webp`);
  },
});

const contractStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(UPLOAD_DIR, 'contracts'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});

const documentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(UPLOAD_DIR, 'documents'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});

const imageFilter = (req, file, cb) => {
  if (!IMAGE_TYPES.includes(file.mimetype)) {
    cb(new ApiError(400, 'INVALID_FILE', 'Only images are allowed (JPEG, PNG, WebP, GIF)'), false);
  } else {
    cb(null, true);
  }
};

const documentFilter = (req, file, cb) => {
  if (!DOCUMENT_TYPES.includes(file.mimetype)) {
    cb(new ApiError(400, 'INVALID_FILE', 'Only images, PDF, Word, and Excel files are allowed'), false);
  } else {
    cb(null, true);
  }
};

const logoUpload = multer({
  storage: logoStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: imageFilter,
});

const contractUpload = multer({
  storage: contractStorage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: documentFilter,
});

const documentUpload = multer({
  storage: documentStorage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: documentFilter,
});

module.exports = { logoUpload, contractUpload, documentUpload };
