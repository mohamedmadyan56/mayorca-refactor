const Task = require('../models/Task');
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
    if (['completed', 'priority', 'category', 'createdBy'].includes(key)) {
      if (key === 'completed') {
        filter[key] = value === 'true';
      } else {
        filter[key] = value;
      }
    }
  }

  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
    ];
  }

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('createdBy', 'name')
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Task.countDocuments(filter),
  ]);

  sendSuccess(res, tasks, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const getById = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id).populate('createdBy', 'name');
  if (!task) {
    return next(ApiError.notFound('Task not found'));
  }
  sendSuccess(res, task);
});

const create = asyncHandler(async (req, res) => {
  const task = await Task.create(req.body);

  await Activity.create({
    employeeId: req.user.id,
    action: 'create_task',
    details: `Created task: ${task.title}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  const populated = await Task.findById(task._id).populate('createdBy', 'name');

  sendSuccess(res, populated, null, 201);
});

const update = asyncHandler(async (req, res, next) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('createdBy', 'name');

  if (!task) {
    return next(ApiError.notFound('Task not found'));
  }

  await Activity.create({
    employeeId: req.user.id,
    action: 'update_task',
    details: `Updated task: ${task.title}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, task);
});

const deleteTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    return next(ApiError.notFound('Task not found'));
  }

  await Task.findByIdAndDelete(req.params.id);

  await Activity.create({
    employeeId: req.user.id,
    action: 'delete_task',
    details: `Deleted task: ${task.title}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, { message: 'Task deleted successfully' });
});

module.exports = { getAll, getById, create, update, delete: deleteTask };
