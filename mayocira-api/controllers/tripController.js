const Trip = require('../models/Trip');
const Pilgrim = require('../models/Pilgrim');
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
    if (['status', 'flightRouteId'].includes(key)) {
      filter[key] = value;
    }
  }

  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$or = [
      { tripCode: regex },
      { tripName: regex },
    ];
  }

  const [trips, total] = await Promise.all([
    Trip.find(filter)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('flightRouteId', 'routeCode airlineName'),
    Trip.countDocuments(filter),
  ]);

  sendSuccess(res, trips, {
    page: pageNum,
    limit: limitNum,
    total,
    pages: Math.ceil(total / limitNum),
  });
});

const getById = asyncHandler(async (req, res, next) => {
  const trip = await Trip.findById(req.params.id)
    .populate('flightRouteId meccaContractId medinaContractId')
    .populate('supervisorIds', 'nameAr code')
    .populate('pilgrimCount');

  if (!trip) {
    return next(ApiError.notFound('Trip not found'));
  }

  sendSuccess(res, trip);
});

const create = asyncHandler(async (req, res) => {
  const trip = await Trip.create(req.body);

  await Activity.create({
    employeeId: req.user.id,
    action: 'create_trip',
    details: `Created trip: ${trip.tripName} (${trip.tripCode})`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, trip, null, 201);
});

const update = asyncHandler(async (req, res, next) => {
  const trip = await Trip.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!trip) {
    return next(ApiError.notFound('Trip not found'));
  }

  await Activity.create({
    employeeId: req.user.id,
    action: 'update_trip',
    details: `Updated trip: ${trip.tripName} (${trip.tripCode})`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, trip);
});

const deleteTrip = asyncHandler(async (req, res, next) => {
  const trip = await Trip.findById(req.params.id);
  if (!trip) {
    return next(ApiError.notFound('Trip not found'));
  }

  const pilgrimCount = await Pilgrim.countDocuments({ tripId: req.params.id });
  if (pilgrimCount > 0) {
    return next(ApiError.conflict('Cannot delete trip with associated pilgrims'));
  }

  await Trip.findByIdAndDelete(req.params.id);

  await Activity.create({
    employeeId: req.user.id,
    action: 'delete_trip',
    details: `Deleted trip: ${trip.tripName} (${trip.tripCode})`,
    browserInfo: req.headers['user-agent'] || '',
    visitorId: req.ip,
  });

  sendSuccess(res, { message: 'Trip deleted successfully' });
});

module.exports = { getAll, getById, create, update, delete: deleteTrip };
