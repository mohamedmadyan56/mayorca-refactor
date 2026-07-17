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
    if (['lotteryStatus', 'visaStatus', 'travelStatus', 'accommodationStatus', 'supplyStatus', 'delegateId', 'linkedToId'].includes(key)) {
      filter[key] = value;
    }
  }

  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$or = [
      { name: regex },
      { nationalId: regex },
      { phone: regex },
    ];
  }

  const [applicants, total] = await Promise.all([
    HajjApplicant.find(filter)
      .populate('delegateId', 'code nameAr')
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    HajjApplicant.countDocuments(filter),
  ]);

  sendSuccess(res, applicants, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const getById = asyncHandler(async (req, res, next) => {
  const applicant = await HajjApplicant.findById(req.params.id)
    .populate('delegateId', 'code nameAr');
  if (!applicant) {
    return next(ApiError.notFound('Hajj applicant not found'));
  }
  sendSuccess(res, applicant);
});

const create = asyncHandler(async (req, res) => {
  const applicant = await HajjApplicant.create(req.body);

  await Activity.create({
    employeeId: req.user.id,
    action: 'create_hajj_applicant',
    details: `Created hajj applicant: ${applicant.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  const populated = await HajjApplicant.findById(applicant._id)
    .populate('delegateId', 'code nameAr');

  sendSuccess(res, populated, null, 201);
});

const update = asyncHandler(async (req, res, next) => {
  const applicant = await HajjApplicant.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('delegateId', 'code nameAr');

  if (!applicant) {
    return next(ApiError.notFound('Hajj applicant not found'));
  }

  await Activity.create({
    employeeId: req.user.id,
    action: 'update_hajj_applicant',
    details: `Updated hajj applicant: ${applicant.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, applicant);
});

const deleteApplicant = asyncHandler(async (req, res, next) => {
  const applicant = await HajjApplicant.findById(req.params.id);
  if (!applicant) {
    return next(ApiError.notFound('Hajj applicant not found'));
  }

  const linkedCount = await HajjApplicant.countDocuments({ linkedToId: req.params.id });
  if (linkedCount > 0) {
    return next(ApiError.conflict('Cannot delete applicant linked to other applicants'));
  }

  await HajjApplicant.findByIdAndDelete(req.params.id);

  await Activity.create({
    employeeId: req.user.id,
    action: 'delete_hajj_applicant',
    details: `Deleted hajj applicant: ${applicant.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, { message: 'Hajj applicant deleted successfully' });
});

module.exports = { getAll, getById, create, update, delete: deleteApplicant };
