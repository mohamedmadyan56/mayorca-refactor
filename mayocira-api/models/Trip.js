const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
  {
    tripCode: {
      type: String,
      required: [true, 'Trip code is required'],
      unique: true,
      trim: true,
    },
    tripName: {
      type: String,
      required: [true, 'Trip name is required'],
      trim: true,
    },
    travelDate: { type: Date },
    returnDate: { type: Date },
    status: {
      type: String,
      enum: ['مستقبلية', 'نشطة', 'مكتملة'],
      default: 'مستقبلية',
    },
    flightRouteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FlightRoute',
      default: null,
    },
    meccaContractId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contract',
      default: null,
    },
    medinaContractId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contract',
      default: null,
    },
    makkahRoomsCount: { type: Number, default: 0, min: 0 },
    medinaRoomsCount: { type: Number, default: 0, min: 0 },
    supervisorIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Delegate',
    }],
    notes: { type: String, default: '' },
    chkVisas: { type: Boolean, default: false },
    chkBarcodes: { type: Boolean, default: false },
    chkFlights: { type: Boolean, default: false },
    chkIdCards: { type: Boolean, default: false },
    chkFiles: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

tripSchema.index({ status: 1 });
tripSchema.index({ travelDate: -1 });

tripSchema.virtual('pilgrimCount', {
  ref: 'Pilgrim',
  localField: '_id',
  foreignField: 'tripId',
  count: true,
});

module.exports = mongoose.model('Trip', tripSchema);
