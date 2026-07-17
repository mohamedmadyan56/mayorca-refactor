const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema(
  {
    companyNameAr: {
      type: String,
      default: 'مايوركا للسياحة',
      trim: true,
    },
    companyNameEn: {
      type: String,
      default: 'MAYORCA Travel',
      trim: true,
    },
    companyLogo: { type: String, default: '' },
    brandingColor: {
      type: String,
      default: '#D90429',
      match: [/^#[0-9A-Fa-f]{6}$/, 'Invalid color format — use Hex (#RRGGBB)'],
    },
    exportFormat: {
      type: String,
      enum: ['PDF', 'Excel'],
      default: 'PDF',
    },
    enableNotifications: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

settingSchema.pre('save', async function (next) {
  if (this.isNew) {
    const count = await mongoose.model('Setting').countDocuments();
    if (count > 0) {
      const error = new Error('Settings already exist — only one settings document allowed');
      error.statusCode = 409;
      return next(error);
    }
  }
  next();
});

module.exports = mongoose.model('Setting', settingSchema);
