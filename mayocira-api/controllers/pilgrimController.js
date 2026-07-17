const Pilgrim = require('../models/Pilgrim');
const Document = require('../models/Document');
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
    if (['gender', 'category', 'visaStatus', 'tripId', 'delegateId', 'groupId'].includes(key)) {
      filter[key] = value;
    }
  }

  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$or = [
      { name: regex },
      { phone: regex },
      { passportNumber: regex },
    ];
  }

  const [pilgrims, total] = await Promise.all([
    Pilgrim.find(filter)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('tripId delegateId groupId'),
    Pilgrim.countDocuments(filter),
  ]);

  sendSuccess(res, pilgrims, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const getById = asyncHandler(async (req, res, next) => {
  const pilgrim = await Pilgrim.findById(req.params.id).populate('tripId delegateId groupId');
  if (!pilgrim) {
    return next(ApiError.notFound('Pilgrim not found'));
  }
  sendSuccess(res, pilgrim);
});

const create = asyncHandler(async (req, res) => {
  const pilgrim = await Pilgrim.create(req.body);

  await Activity.create({
    employeeId: req.user.id,
    action: 'create_pilgrim',
    details: `Created pilgrim: ${pilgrim.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, pilgrim, null, 201);
});

const update = asyncHandler(async (req, res, next) => {
  const pilgrim = await Pilgrim.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!pilgrim) {
    return next(ApiError.notFound('Pilgrim not found'));
  }

  await Activity.create({
    employeeId: req.user.id,
    action: 'update_pilgrim',
    details: `Updated pilgrim: ${pilgrim.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, pilgrim);
});

const deletePilgrim = asyncHandler(async (req, res, next) => {
  const pilgrim = await Pilgrim.findById(req.params.id);
  if (!pilgrim) {
    return next(ApiError.notFound('Pilgrim not found'));
  }

  const docCount = await Document.countDocuments({ pilgrimId: req.params.id });
  if (docCount > 0) {
    return next(ApiError.conflict('Cannot delete pilgrim with associated documents'));
  }

  await Pilgrim.findByIdAndDelete(req.params.id);

  await Activity.create({
    employeeId: req.user.id,
    action: 'delete_pilgrim',
    details: `Deleted pilgrim: ${pilgrim.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, { message: 'Pilgrim deleted successfully' });
});

module.exports = { getAll, getById, create, update, delete: deletePilgrim };
