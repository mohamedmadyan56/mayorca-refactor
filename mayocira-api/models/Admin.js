const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: 'admin',
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
    },
    role: {
      type: String,
      default: 'admin',
      enum: ['admin'],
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

adminSchema.pre('save', async function (next) {
  if (this.isNew) {
    const count = await mongoose.model('Admin').countDocuments();
    if (count > 0) {
      const error = new Error('Admin already exists — only one admin allowed');
      error.statusCode = 409;
      return next(error);
    }
  }
  next();
});

module.exports = mongoose.model('Admin', adminSchema);
