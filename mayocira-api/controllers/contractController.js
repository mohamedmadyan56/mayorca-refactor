const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const Contract = require('../models/Contract');
const Trip = require('../models/Trip');
const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/response');

const saveBase64File = async (base64String, subDir) => {
  const matches = base64String.match(/^data:(.+);base64,(.+)$/);
  if (!matches) return null;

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
  const { page = 1, limit = 50, sort = '-createdAt', search, ...filters } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const filter = {};
  for (const [key, value] of Object.entries(filters)) {
    if (['city', 'isActive', 'hotelName'].includes(key)) {
      if (key === 'isActive') {
        filter[key] = value === 'true';
      } else {
        filter[key] = value;
      }
    }
  }

  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$or = [
      { name: regex },
      { hotelName: regex },
      { contractNumber: regex },
    ];
  }

  const [contracts, total] = await Promise.all([
    Contract.find(filter)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Contract.countDocuments(filter),
  ]);

  sendSuccess(res, contracts, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const getById = asyncHandler(async (req, res, next) => {
  const contract = await Contract.findById(req.params.id);
  if (!contract) {
    return next(ApiError.notFound('Contract not found'));
  }
  sendSuccess(res, contract);
});

const create = asyncHandler(async (req, res) => {
  const body = { ...req.body };

  if (req.file) {
    body.contractFile = req.file.filename;
    body.contractFileName = req.file.originalname;
  } else if (body.contractFile && typeof body.contractFile === 'string' && body.contractFile.startsWith('data:')) {
    const filename = await saveBase64File(body.contractFile, 'contracts');
    if (filename) {
      body.contractFile = filename;
      body.contractFileName = body.contractFileName || filename;
    }
  }

  const contract = await Contract.create(body);

  await Activity.create({
    employeeId: req.user.id,
    action: 'create_contract',
    details: `Created contract: ${contract.name} (${contract.city})`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, contract, null, 201);
});

const update = asyncHandler(async (req, res, next) => {
  const contract = await Contract.findById(req.params.id);
  if (!contract) {
    return next(ApiError.notFound('Contract not found'));
  }

  const body = { ...req.body };

  if (req.file) {
    if (contract.contractFile) {
      const oldPath = path.join(process.env.UPLOAD_DIR || './uploads', 'contracts', contract.contractFile);
      try { fs.unlinkSync(oldPath); } catch {} /* file may not exist */
    }
    body.contractFile = req.file.filename;
    body.contractFileName = req.file.originalname;
  } else if (body.contractFile && typeof body.contractFile === 'string' && body.contractFile.startsWith('data:')) {
    if (contract.contractFile) {
      const oldPath = path.join(process.env.UPLOAD_DIR || './uploads', 'contracts', contract.contractFile);
      try { fs.unlinkSync(oldPath); } catch {} /* file may not exist */
    }
    const filename = await saveBase64File(body.contractFile, 'contracts');
    if (filename) {
      body.contractFile = filename;
      body.contractFileName = body.contractFileName || filename;
    }
  }

  Object.assign(contract, body);
  await contract.save();

  await Activity.create({
    employeeId: req.user.id,
    action: 'update_contract',
    details: `Updated contract: ${contract.name} (${contract.city})`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, contract);
});

const deleteContract = asyncHandler(async (req, res, next) => {
  const contract = await Contract.findById(req.params.id);
  if (!contract) {
    return next(ApiError.notFound('Contract not found'));
  }

  const tripCount = await Trip.countDocuments({
    $or: [
      { meccaContractId: req.params.id },
      { medinaContractId: req.params.id },
    ],
  });
  if (tripCount > 0) {
    return next(ApiError.conflict('Cannot delete contract with associated trips'));
  }

  if (contract.contractFile) {
    const filePath = path.join(process.env.UPLOAD_DIR || './uploads', 'contracts', contract.contractFile);
    try { fs.unlinkSync(filePath); } catch {} /* file may not exist */
  }

  await Contract.findByIdAndDelete(req.params.id);

  await Activity.create({
    employeeId: req.user.id,
    action: 'delete_contract',
    details: `Deleted contract: ${contract.name} (${contract.city})`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, { message: 'Contract deleted successfully' });
});

module.exports = { getAll, getById, create, update, delete: deleteContract };
