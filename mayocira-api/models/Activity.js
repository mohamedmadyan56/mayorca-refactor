const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
    action: {
      type: String,
      required: [true, 'Action type is required'],
    },
    details: { type: String, default: '' },
    browserInfo: { type: String, default: '' },
    visitorId: { type: String, default: '' },
    type: { type: String, default: 'activity' },
    screen: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    os: { type: String, default: '' },
    device: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { toJSON: { virtuals: true }, timestamps: true }
);

activitySchema.index({ timestamp: -1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
activitySchema.index({ employeeId: 1, timestamp: -1 });
activitySchema.index({ visitorId: 1 });

module.exports = mongoose.model('Activity', activitySchema);
