const bcrypt = require('bcryptjs');
const Employee = require('../models/Employee');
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
    if (['name'].includes(key)) {
      filter[key] = value;
    }
  }

  if (search) {
    filter.name = { $regex: search, $options: 'i' };
  }

  const [employees, total] = await Promise.all([
    Employee.find(filter)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Employee.countDocuments(filter),
  ]);

  sendSuccess(res, employees, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const getById = asyncHandler(async (req, res, next) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) {
    return next(ApiError.notFound('Employee not found'));
  }
  sendSuccess(res, employee);
});

const create = asyncHandler(async (req, res) => {
  const { pin, ...rest } = req.body;
  const passwordHash = await bcrypt.hash(pin, 12);
  const employee = await Employee.create({ ...rest, passwordHash });

  await Activity.create({
    employeeId: req.user.id,
    action: 'create_employee',
    details: `Created employee: ${employee.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, employee, null, 201);
});

const update = asyncHandler(async (req, res, next) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) {
    return next(ApiError.notFound('Employee not found'));
  }

  const { pin, ...rest } = req.body;

  if (pin) {
    rest.passwordHash = await bcrypt.hash(pin, 12);
  }

  Object.assign(employee, rest);
  await employee.save();

  await Activity.create({
    employeeId: req.user.id,
    action: 'update_employee',
    details: `Updated employee: ${employee.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, employee);
});

const deleteEmployee = asyncHandler(async (req, res, next) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) {
    return next(ApiError.notFound('Employee not found'));
  }

  const taskCount = await Task.countDocuments({ createdBy: req.params.id });
  if (taskCount > 0) {
    return next(ApiError.conflict('Cannot delete employee with associated tasks'));
  }

  await Employee.findByIdAndDelete(req.params.id);

  await Activity.create({
    employeeId: req.user.id,
    action: 'delete_employee',
    details: `Deleted employee: ${employee.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, { message: 'Employee deleted successfully' });
});

module.exports = { getAll, getById, create, update, delete: deleteEmployee };
