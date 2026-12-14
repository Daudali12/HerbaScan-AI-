const mongoose = require('mongoose');

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const reminderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    remedyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HerbalRemedy',
      required: true,
    },
    herbName: {
      type: String,
      required: true,
      trim: true,
    },
    illness: {
      type: String,
      required: true,
      trim: true,
    },
    dosageQuantity: {
      type: String,
      required: true,
      trim: true,
    },
    usageInstructions: {
      type: String,
      required: true,
      trim: true,
    },
    reminderTimes: {
      type: [String],
      required: true,
      validate: {
        validator: (times) =>
          times.length > 0 && times.every((time) => timePattern.test(time)),
        message: 'Reminder times must use 24-hour HH:mm format.',
      },
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminder', reminderSchema);