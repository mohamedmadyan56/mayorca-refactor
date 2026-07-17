const mongoose = require('mongoose');

const delegateSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Delegate code is required'],
      unique: true,
      trim: true,
    },
    nameAr: {
      type: String,
      required: [true, 'Delegate name is required'],
      trim: true,
    },
    phoneEgypt: { type: String, default: '' },
    phoneSaudi: { type: String, default: '' },
    registrationStatus: {
      type: String,
      enum: ['غير مسجل', 'مسجل وغير مفعل', 'مسجل ومفعل'],
      default: 'غير مسجل',
    },
    registrationDate: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

delegateSchema.index({ nameAr: 1 });

module.exports = mongoose.model('Delegate', delegateSchema);
