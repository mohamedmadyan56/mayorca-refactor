const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const Document = require('../models/Document');
const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/response');

const saveBase64File = async (base64String, subDir) => {
  const matches = base64String.match(/^data:(.+);base64,(.+)$/);
  if (!matches) throw ApiError.badRequest('INVALID_FILE', 'Invalid base64 file data');

  const extMap = {
    'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp',
    'image/gif': '.gif', 'application/pdf': '.pdf',
  };
  const ext = extMap[matches[1]] || '.bin';
  const filename = `${uuidv4()}${ext}`;
  const filePath = path.join(process.env.UPLOAD_DIR || './uploads', subDir, filename);

  await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
  await fs.promises.writeFile(filePath, Buffer.from(matches[2], 'base64'));

  return filename;
};

const getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, sort = '-createdAt', ...filters } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const filter = {};
  for (const [key, value] of Object.entries(filters)) {
    if (['documentType', 'pilgrimId'].includes(key)) {
      filter[key] = value;
    }
  }

  const [documents, total] = await Promise.all([
    Document.find(filter)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('pilgrimId', 'name passportNumber'),
    Document.countDocuments(filter),
  ]);

  sendSuccess(res, documents, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const getById = asyncHandler(async (req, res, next) => {
  const document = await Document.findById(req.params.id).populate('pilgrimId', 'name passportNumber');
  if (!document) {
    return next(ApiError.notFound('Document not found'));
  }
  sendSuccess(res, document);
});

const upload = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('INVALID_FILE', 'No file uploaded');
  }

  const doc = await Document.create({
    documentType: req.body.documentType || 'General',
    storedFilename: req.file.filename,
    originalFilename: req.file.originalname,
    fileExtension: path.extname(req.file.originalname).toLowerCase(),
    size: req.file.size,
    pilgrimId: req.body.pilgrimId || null,
  });

  await Activity.create({
    employeeId: req.user.id,
    action: 'upload_document',
    details: `Uploaded document: ${doc.originalFilename} (${doc.documentType})`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, doc, null, 201);
});

const createFromBase64 = asyncHandler(async (req, res) => {
  if (!req.body.storedFilename) {
    throw ApiError.badRequest('INVALID_FILE', 'No file data provided');
  }

  const storedFilename = await saveBase64File(req.body.storedFilename, 'documents');

  const doc = await Document.create({
    documentType: req.body.documentType || 'General',
    storedFilename,
    originalFilename: req.body.originalFilename || storedFilename,
    fileExtension: req.body.fileExtension || path.extname(storedFilename).toLowerCase(),
    size: req.body.size || 0,
    pilgrimId: req.body.pilgrimId || null,
  });

  await Activity.create({
    employeeId: req.user.id,
    action: 'upload_document',
    details: `Uploaded document: ${doc.originalFilename} (${doc.documentType})`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, doc, null, 201);
});

const update = asyncHandler(async (req, res, next) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    return next(ApiError.notFound('Document not found'));
  }

  if (req.file) {
    const oldPath = path.join(process.env.UPLOAD_DIR || './uploads', 'documents', doc.storedFilename);
    try { fs.unlinkSync(oldPath); } catch {} /* file may not exist */

    doc.storedFilename = req.file.filename;
    doc.originalFilename = req.file.originalname;
    doc.fileExtension = path.extname(req.file.originalname).toLowerCase();
    doc.size = req.file.size;
  }

  if (req.body.documentType) doc.documentType = req.body.documentType;
  if (req.body.pilgrimId !== undefined) doc.pilgrimId = req.body.pilgrimId || null;

  await doc.save();

  await Activity.create({
    employeeId: req.user.id,
    action: 'update_document',
    details: `Updated document: ${doc.originalFilename}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, doc);
});

const deleteDocument = asyncHandler(async (req, res, next) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    return next(ApiError.notFound('Document not found'));
  }

  const filePath = path.join(process.env.UPLOAD_DIR || './uploads', 'documents', doc.storedFilename);
  try { fs.unlinkSync(filePath); } catch {} /* file may not exist */

  await Document.findByIdAndDelete(req.params.id);

  await Activity.create({
    employeeId: req.user.id,
    action: 'delete_document',
    details: `Deleted document: ${doc.originalFilename}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, { message: 'Document deleted successfully' });
});

module.exports = { getAll, getById, upload, createFromBase64, update, delete: deleteDocument };
