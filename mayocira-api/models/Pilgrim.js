const mongoose = require('mongoose');

const pilgrimSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Pilgrim name is required'],
      trim: true,
    },
    gender: {
      type: String,
      enum: ['ذكر', 'أنثى'],
      default: 'ذكر',
    },
    category: {
      type: String,
      enum: ['بالغ', 'طفل', 'رضيع'],
      default: 'بالغ',
    },
    phone: { type: String, trim: true, default: '' },
    passportNumber: { type: String, trim: true, default: '' },
    passportType: {
      type: String,
      enum: ['لم يتم الاستلام', 'أصل', 'صورة', ''],
      default: '',
    },
    hasImage: {
      type: String,
      enum: ['لا', 'نعم'],
      default: 'لا',
    },
    visaStatus: {
      type: String,
      enum: ['مطلوب', 'تم', 'غير مطلوب', 'قيد التنفيذ'],
      default: 'مطلوب',
    },
    visaType: { type: String, default: '' },
    travelPermit: {
      type: String,
      enum: ['قيد التنفيذ', 'تم', 'غير مطلوب'],
      default: 'غير مطلوب',
    },
    barcodeStatus: {
      type: String,
      enum: ['مطلوب', 'تم', 'غير مطلوب'],
      default: 'مطلوب',
    },
    flightTicket: { type: String, default: 'مع الرحلة' },
    idCardStatus: {
      type: String,
      enum: ['غير تم', 'تم'],
      default: 'غير تم',
    },
    roomType: { type: String, default: '' },
    roomNumber: { type: String, default: '' },
    notes: { type: String, default: '' },
    hotelNames: [{ type: String }],
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      default: null,
    },
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      default: null,
    },
    delegateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Delegate',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

pilgrimSchema.index({ name: 1 });
pilgrimSchema.index({ passportNumber: 1 });
pilgrimSchema.index({ phone: 1 });
pilgrimSchema.index({ tripId: 1 });
pilgrimSchema.index({ delegateId: 1 });
pilgrimSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Pilgrim', pilgrimSchema);
