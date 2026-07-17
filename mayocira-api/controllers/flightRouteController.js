const FlightRoute = require('../models/FlightRoute');
const Trip = require('../models/Trip');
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
    if (['status', 'airlineName', 'provider'].includes(key)) {
      filter[key] = value;
    }
  }

  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$or = [
      { routeCode: regex },
      { airlineName: regex },
      { departureAirport: regex },
      { arrivalAirport: regex },
    ];
  }

  const [routes, total] = await Promise.all([
    FlightRoute.find(filter)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    FlightRoute.countDocuments(filter),
  ]);

  sendSuccess(res, routes, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const getById = asyncHandler(async (req, res, next) => {
  const route = await FlightRoute.findById(req.params.id);
  if (!route) {
    return next(ApiError.notFound('Flight route not found'));
  }
  sendSuccess(res, route);
});

const create = asyncHandler(async (req, res) => {
  const route = await FlightRoute.create(req.body);

  await Activity.create({
    employeeId: req.user.id,
    action: 'create_flight_route',
    details: `Created flight route: ${route.routeCode}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, route, null, 201);
});

const update = asyncHandler(async (req, res, next) => {
  const route = await FlightRoute.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!route) {
    return next(ApiError.notFound('Flight route not found'));
  }

  await Activity.create({
    employeeId: req.user.id,
    action: 'update_flight_route',
    details: `Updated flight route: ${route.routeCode}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, route);
});

const deleteRoute = asyncHandler(async (req, res, next) => {
  const route = await FlightRoute.findById(req.params.id);
  if (!route) {
    return next(ApiError.notFound('Flight route not found'));
  }

  const tripCount = await Trip.countDocuments({ flightRouteId: req.params.id });
  if (tripCount > 0) {
    return next(ApiError.conflict('Cannot delete flight route with associated trips'));
  }

  await FlightRoute.findByIdAndDelete(req.params.id);

  await Activity.create({
    employeeId: req.user.id,
    action: 'delete_flight_route',
    details: `Deleted flight route: ${route.routeCode}`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, { message: 'Flight route deleted successfully' });
});

module.exports = { getAll, getById, create, update, delete: deleteRoute };
