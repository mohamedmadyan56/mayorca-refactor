const mongoose = require('mongoose');

const hajjApplicantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    nationalId: { type: String, default: '' },
    phone: { type: String, default: '' },
    lotteryStatus: {
      type: String,
      enum: ['قيد الانتظار', 'مقبول', 'مرفوض'],
      default: 'قيد الانتظار',
    },
    visaStatus: { type: String, default: 'لم تبدأ' },
    travelStatus: { type: String, default: 'لم تبدأ' },
    accommodationStatus: { type: String, default: 'لم يتم التسكين' },
    supplyStatus: {
      type: String,
      enum: ['لم يتم الدفع', 'تم الدفع'],
      default: 'لم يتم الدفع',
    },
    relationshipType: {
      type: String,
      enum: ['مقدم الطلب', 'اب', 'ام', 'زوج', 'زوجة', 'اخ', 'اخت', 'ابن', 'ابنه', 'جد', 'جدة', 'حفيد', 'حفيدة', 'فاضي'],
      default: 'مقدم الطلب',
    },
    linkageType: { type: String, default: '' },
    notes: { type: String, default: '' },
    delegateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Delegate',
      default: null,
    },
    linkedToId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HajjApplicant',
      default: null,
      validate: {
        validator: function (v) {
          return !this._id || !v || v.toString() !== this._id.toString();
        },
        message: 'Cannot link applicant to themselves',
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

hajjApplicantSchema.index({ delegateId: 1 });
hajjApplicantSchema.index({ linkedToId: 1 });
hajjApplicantSchema.index({ nationalId: 1 });

module.exports = mongoose.model('HajjApplicant', hajjApplicantSchema);
