const mongoose = require('mongoose');

const contractSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Contract name is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      enum: ['مكة', 'المدينة'],
    },
    contractNumber: { type: String, default: '' },
    checkInDate: { type: Date },
    checkOutDate: { type: Date },
    notes: { type: String, default: '' },
    contractFile: { type: String, default: '' },
    contractFileName: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    hotelName: { type: String, default: '' },
    hotelAddress: { type: String, default: '' },
    hotelPhone: { type: String, default: '' },
    contactPerson: { type: String, default: '' },
    totalRooms: { type: Number, default: 0, min: 0 },
    usedRoomsManual: { type: Number, default: 0, min: 0 },
    singleRooms: { type: Number, default: 0, min: 0 },
    doubleRooms: { type: Number, default: 0, min: 0 },
    tripleRooms: { type: Number, default: 0, min: 0 },
    quadRooms: { type: Number, default: 0, min: 0 },
    quintupleRooms: { type: Number, default: 0, min: 0 },
    sextupleRooms: { type: Number, default: 0, min: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

contractSchema.index({ city: 1, isActive: -1 });

module.exports = mongoose.model('Contract', contractSchema);
