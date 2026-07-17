const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
    },
    notes: { type: String, default: '' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

groupSchema.virtual('pilgrimCount', {
  ref: 'Pilgrim',
  localField: '_id',
  foreignField: 'groupId',
  count: true,
});

groupSchema.index({ name: 1 });

module.exports = mongoose.model('Group', groupSchema);
