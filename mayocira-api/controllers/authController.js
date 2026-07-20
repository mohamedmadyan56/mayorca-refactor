const bcrypt = require('bcryptjs');
const { signToken } = require('../utils/jwt');
const Admin = require('../models/Admin');
const Employee = require('../models/Employee');
const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/response');
const logger = require('../utils/logger');














const login = asyncHandler(async (req, res, next) => {
  const { name, pin, fingerprintId } = req.body;

 let user = await Admin.findOne({ name });
let role = null;

if (user) {
  role = 'admin';
} else {
  user = await Employee.findOne({ name });

  if (user) {
    role = 'employee';
  }
}

  if (!user || !(await bcrypt.compare(pin, user.passwordHash))) {
    logger.warn(`Failed login attempt for: ${name}`);
    if (role === 'employee') {
      await Activity.create({
        employeeId: user?._id || null,
        action: 'محاولة دخول فاشلة',
        details: `فشل تسجيل دخول للموظف: ${name}`,
        browserInfo: req.headers['user-agent'] || '',
        visitorId: fingerprintId || req.ip,
        type: 'activity',
      });
    }
    return next(ApiError.unauthorized('Invalid name or PIN'));
  }

  if (role === 'employee' && user.allowedDevices && user.allowedDevices.length > 0) {
    const deviceAllowed = user.allowedDevices.some(d => d.visitorId === fingerprintId && d.active);
    if (!deviceAllowed) {
      logger.warn(`Device mismatch for: ${name}`);
      await Activity.create({
        employeeId: user._id,
        action: 'محاولة دخول فاشلة',
        details: 'محاولة دخول من جهاز غير مصرح به',
        browserInfo: req.headers['user-agent'] || '',
        visitorId: fingerprintId || req.ip,
        type: 'activity',
      });
      return next(ApiError.unauthorized('هذا الجهاز غير مصرح به. تم تخصيص أجهزة معينة لهذا الموظف'));
    }
  }

  const payload = { sub: user._id, role, name: user.name };
  if (role === 'employee') {
    payload.permissions = user.permissions;
  }

  const token = signToken(payload);

  await Activity.create({
    employeeId: role === 'employee' ? user._id : null,
    action: 'تسجيل دخول',
    details: `تسجيل دخول ناجح للمستخدم: ${user.name}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: fingerprintId || req.ip,
    type: 'activity',
  });

  logger.info(`User logged in: ${user.name} (${role})`);

  sendSuccess(res, {
    token,
    user: {
      id: user._id,
      name: user.name,
      role,
      permissions: role === 'employee' ? user.permissions : undefined,
    },
  });
});

const verify = asyncHandler(async (req, res) => {
  sendSuccess(res, { valid: true, user: req.user });
});

const getMe = asyncHandler(async (req, res, next) => {
  let user;
  if (req.user.role === 'admin') {
    user = await Admin.findById(req.user.id);
  } else {
    user = await Employee.findById(req.user.id);
  }

  if (!user) {
    return next(ApiError.notFound('User not found'));
  }

  const data = { id: user._id, name: user.name, role: req.user.role };
  if (req.user.role === 'employee') {
    data.permissions = user.permissions;
  }

  sendSuccess(res, data);
});

const changePin = asyncHandler(async (req, res, next) => {
  const { currentPin, newPin } = req.body;

  const Model = req.user.role === 'admin' ? Admin : Employee;
  const user = await Model.findById(req.user.id);

  if (!user) {
    return next(ApiError.notFound('User not found'));
  }

  if (!(await bcrypt.compare(currentPin, user.passwordHash))) {
    return next(ApiError.unauthorized('Current PIN is incorrect'));
  }

  user.passwordHash = await bcrypt.hash(newPin, 12);
  await user.save();

  logger.info(`PIN changed for: ${user.name} (${req.user.role})`);

  sendSuccess(res, { message: 'PIN changed successfully' });
});

module.exports = { login, verify, getMe, changePin };
