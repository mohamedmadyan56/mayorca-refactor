const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    documentType: {
      type: String,
      enum: ['Passport', 'Visa', 'Barcode', 'ID', 'General'],
      default: 'General',
    },
    storedFilename: {
      type: String,
      required: [true, 'File path is required'],
    },
    originalFilename: {
      type: String,
      required: [true, 'Original filename is required'],
    },
    fileExtension: { type: String },
    size: { type: Number },
    pilgrimId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pilgrim',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

documentSchema.index({ documentType: 1 });
documentSchema.index({ pilgrimId: 1 });

module.exports = mongoose.model('Document', documentSchema);
