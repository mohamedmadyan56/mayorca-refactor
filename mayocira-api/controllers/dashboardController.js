const Pilgrim = require('../models/Pilgrim');
const Trip = require('../models/Trip');
const Delegate = require('../models/Delegate');
const HajjApplicant = require('../models/HajjApplicant');
const Employee = require('../models/Employee');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const get = asyncHandler(async (req, res) => {
  const [
    totalPilgrims,
    totalTrips,
    totalDelegates,
    totalApplicants,
    totalEmployees,
    pendingTasks,
    completedTasks,
  ] = await Promise.all([
    Pilgrim.countDocuments(),
    Trip.countDocuments(),
    Delegate.countDocuments(),
    HajjApplicant.countDocuments(),
    Employee.countDocuments(),
    Task.countDocuments({ completed: false }),
    Task.countDocuments({ completed: true }),
  ]);

  sendSuccess(res, {
    pilgrims: totalPilgrims,
    trips: totalTrips,
    delegates: totalDelegates,
    hajjApplicants: totalApplicants,
    employees: totalEmployees,
    tasks: {
      pending: pendingTasks,
      completed: completedTasks,
      total: pendingTasks + completedTasks,
    },
  });
});

module.exports = { get };
