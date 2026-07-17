const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/response');

const getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, sort = '-timestamp', search, employeeId, action, type } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const filter = {};
  if (employeeId) filter.employeeId = employeeId;
  if (action) filter.action = action;
  if (type) filter.type = type;

  if (search) {
    filter.details = { $regex: search, $options: 'i' };
  }

  const [activities, total] = await Promise.all([
    Activity.find(filter)
      .populate('employeeId', 'name')
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Activity.countDocuments(filter),
  ]);

  sendSuccess(res, activities, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const createFingerprint = asyncHandler(async (req, res) => {
  const { visitorId, browserInfo, screen, os, device } = req.body;
  if (!visitorId) {
    throw ApiError.badRequest('visitorId is required');
  }

  const existing = await Activity.findOne({ type: 'fingerprint', visitorId });
  if (existing) {
    existing.timestamp = Date.now();
    existing.isActive = true;
    if (req.user?.id) existing.employeeId = req.user.id;
    if (browserInfo) existing.browserInfo = browserInfo;
    if (screen) existing.screen = screen;
    if (os) existing.os = os;
    if (device) existing.device = device;
    await existing.save();
    return sendSuccess(res, existing);
  }

  const fp = await Activity.create({
    employeeId: req.user?.id || null,
    action: 'تسجيل جهاز',
    type: 'fingerprint',
    visitorId,
    browserInfo: browserInfo || req.headers['user-agent'] || '',
    screen: screen || '',
    os: os || '',
    device: device || '',
    isActive: true,
  });

  sendSuccess(res, fp, null, 201);
});

const toggleDeviceStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;

  const device = await Activity.findById(id);
  if (!device || device.type !== 'fingerprint') {
    throw ApiError.notFound('Device not found');
  }

  device.isActive = isActive;
  await device.save();

  sendSuccess(res, device);
});

module.exports = { getAll, createFingerprint, toggleDeviceStatus };
