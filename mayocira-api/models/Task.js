const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: { type: String, default: '' },
    priority: { type: String, default: 'medium' },
    category: { type: String, default: 'عام' },
    dueDate: { type: String, default: '' },
    reminderDate: { type: String, default: '' },
    reminderTime: { type: String, default: '' },
    reminderOption: { type: String, default: '' },
    completed: { type: Boolean, default: false },
    notified: { type: Boolean, default: false },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

taskSchema.index({ completed: 1 });
taskSchema.index({ dueDate: 1 });

module.exports = mongoose.model('Task', taskSchema);
