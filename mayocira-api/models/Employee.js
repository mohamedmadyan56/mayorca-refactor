const mongoose = require('mongoose');

const permissionFields = {
  export: { type: Boolean, default: false },
  print: { type: Boolean, default: false },
  download: { type: Boolean, default: false },
  upload: { type: Boolean, default: false },
};

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Employee name is required'],
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
    },
    allowedDevices: {
      type: [{
        visitorId: { type: String, required: true },
        active: { type: Boolean, default: true },
      }],
      default: [],
    },
    permissions: {
      reports: { type: new mongoose.Schema({ export: Boolean, print: Boolean }, { _id: false }), default: () => ({ export: false, print: false }) },
      manifest: { type: new mongoose.Schema({ export: Boolean, print: Boolean }, { _id: false }), default: () => ({ export: false, print: false }) },
      contracts: { type: new mongoose.Schema({ export: Boolean, print: Boolean, download: Boolean }, { _id: false }), default: () => ({ export: false, print: false, download: false }) },
      delegates: { type: new mongoose.Schema({ export: Boolean, print: Boolean }, { _id: false }), default: () => ({ export: false, print: false }) },
      delegateProfile: { type: new mongoose.Schema({ export: Boolean, print: Boolean }, { _id: false }), default: () => ({ export: false, print: false }) },
      flightRoutes: { type: new mongoose.Schema({ export: Boolean, print: Boolean }, { _id: false }), default: () => ({ export: false, print: false }) },
      pilgrims: { type: new mongoose.Schema({ export: Boolean }, { _id: false }), default: () => ({ export: false }) },
      hajj: { type: new mongoose.Schema({ print: Boolean }, { _id: false }), default: () => ({ print: false }) },
      documents: { type: new mongoose.Schema({ download: Boolean, upload: Boolean }, { _id: false }), default: () => ({ download: false, upload: false }) },
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('Employee', employeeSchema);
