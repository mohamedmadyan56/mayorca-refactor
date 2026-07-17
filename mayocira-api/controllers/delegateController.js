const Delegate = require('../models/Delegate');
const Pilgrim = require('../models/Pilgrim');
const HajjApplicant = require('../models/HajjApplicant');
const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/response');

const getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, sort = '-createdAt', search, ...filters } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const filter = {};
  for (const [key, value] of Object.entries(filters)) {
    if (['registrationStatus'].includes(key)) {
      filter[key] = value;
    }
  }

  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$or = [
      { code: regex },
      { nameAr: regex },
      { phoneEgypt: regex },
      { phoneSaudi: regex },
    ];
  }

  const [delegates, total] = await Promise.all([
    Delegate.find(filter)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Delegate.countDocuments(filter),
  ]);

  sendSuccess(res, delegates, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const getById = asyncHandler(async (req, res, next) => {
  const delegate = await Delegate.findById(req.params.id);
  if (!delegate) {
    return next(ApiError.notFound('Delegate not found'));
  }
  sendSuccess(res, delegate);
});

const create = asyncHandler(async (req, res) => {
  const delegate = await Delegate.create(req.body);

  await Activity.create({
    employeeId: req.user.id,
    action: 'create_delegate',
    details: `Created delegate: ${delegate.nameAr} (${delegate.code})`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, delegate, null, 201);
});

const update = asyncHandler(async (req, res, next) => {
  const delegate = await Delegate.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!delegate) {
    return next(ApiError.notFound('Delegate not found'));
  }

  await Activity.create({
    employeeId: req.user.id,
    action: 'update_delegate',
    details: `Updated delegate: ${delegate.nameAr} (${delegate.code})`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, delegate);
});

const deleteDelegate = asyncHandler(async (req, res, next) => {
  const delegate = await Delegate.findById(req.params.id);
  if (!delegate) {
    return next(ApiError.notFound('Delegate not found'));
  }

  const pilgrimCount = await Pilgrim.countDocuments({ delegateId: req.params.id });
  if (pilgrimCount > 0) {
    return next(ApiError.conflict('Cannot delete delegate with associated pilgrims'));
  }

  const applicantCount = await HajjApplicant.countDocuments({ delegateId: req.params.id });
  if (applicantCount > 0) {
    return next(ApiError.conflict('Cannot delete delegate with associated hajj applicants'));
  }

  await Delegate.findByIdAndDelete(req.params.id);

  await Activity.create({
    employeeId: req.user.id,
    action: 'delete_delegate',
    details: `Deleted delegate: ${delegate.nameAr} (${delegate.code})`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, { message: 'Delegate deleted successfully' });
});

module.exports = { getAll, getById, create, update, delete: deleteDelegate };
