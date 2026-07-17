const Group = require('../models/Group');
const Pilgrim = require('../models/Pilgrim');
const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/response');

const getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, sort = '-createdAt', ...filters } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const filter = {};

  const [groups, total] = await Promise.all([
    Group.find(filter)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Group.countDocuments(filter),
  ]);

  sendSuccess(res, groups, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const getById = asyncHandler(async (req, res, next) => {
  const group = await Group.findById(req.params.id);
  if (!group) {
    return next(ApiError.notFound('Group not found'));
  }
  sendSuccess(res, group);
});

const create = asyncHandler(async (req, res) => {
  const group = await Group.create({
    name: req.body.name,
    notes: req.body.notes || '',
  });

  await Activity.create({
    employeeId: req.user.id,
    action: 'create_group',
    details: `Created group: ${group.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, group, null, 201);
});

const update = asyncHandler(async (req, res, next) => {
  const group = await Group.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!group) {
    return next(ApiError.notFound('Group not found'));
  }

  await Activity.create({
    employeeId: req.user.id,
    action: 'update_group',
    details: `Updated group: ${group.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, group);
});

const deleteGroup = asyncHandler(async (req, res, next) => {
  const group = await Group.findById(req.params.id);
  if (!group) {
    return next(ApiError.notFound('Group not found'));
  }

  await Pilgrim.updateMany({ groupId: req.params.id }, { groupId: null });

  await Group.findByIdAndDelete(req.params.id);

  await Activity.create({
    employeeId: req.user.id,
    action: 'delete_group',
    details: `Deleted group: ${group.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, { message: 'Group deleted successfully' });
});

module.exports = { getAll, getById, create, update, delete: deleteGroup };
