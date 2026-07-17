const Template = require('../models/Template');
const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/response');

const getAll = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, sort = '-createdAt', search } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const filter = {};
  if (search) {
    filter.name = { $regex: search, $options: 'i' };
  }

  const [templates, total] = await Promise.all([
    Template.find(filter)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Template.countDocuments(filter),
  ]);

  sendSuccess(res, templates, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const getById = asyncHandler(async (req, res, next) => {
  const template = await Template.findById(req.params.id);
  if (!template) {
    return next(ApiError.notFound('Template not found'));
  }
  sendSuccess(res, template);
});

const create = asyncHandler(async (req, res) => {
  const template = await Template.create(req.body);

  await Activity.create({
    employeeId: req.user.id,
    action: 'create_template',
    details: `Created template: ${template.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, template, null, 201);
});

const update = asyncHandler(async (req, res, next) => {
  const template = await Template.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!template) {
    return next(ApiError.notFound('Template not found'));
  }

  await Activity.create({
    employeeId: req.user.id,
    action: 'update_template',
    details: `Updated template: ${template.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, template);
});

const deleteTemplate = asyncHandler(async (req, res, next) => {
  const template = await Template.findById(req.params.id);
  if (!template) {
    return next(ApiError.notFound('Template not found'));
  }

  await Template.findByIdAndDelete(req.params.id);

  await Activity.create({
    employeeId: req.user.id,
    action: 'delete_template',
    details: `Deleted template: ${template.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, { message: 'Template deleted successfully' });
});

module.exports = { getAll, getById, create, update, delete: deleteTemplate };
