const mongoose = require('mongoose');

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const herbalRemedySchema = new mongoose.Schema(
  {
    illness: {
      type: String,
      required: true,
      trim: true,
    },
    herbName: {
      type: String,
      required: true,
      trim: true,
    },
    ingredients: {
      type: [String],
      required: true,
      validate: {
        validator: (ingredients) => ingredients.length > 0,
        message: 'At least one ingredient is required.',
      },
    },
    allergens: {
      type: [{ type: String, lowercase: true, trim: true }],
      default: [],
    },
    usageInstructions: {
      type: String,
      required: true,
      trim: true,
    },
    homemadeSteps: {
      type: [String],
      default: [],
    },
    detailedUsageSteps: {
      type: [String],
      default: [],
    },
    dosageQuantity: {
      type: String,
      required: true,
      trim: true,
    },
    applicationTimes: {
      type: [String],
      required: true,
      validate: {
        validator: (times) =>
          times.length > 0 && times.every((time) => timePattern.test(time)),
        message: 'Application times must use 24-hour HH:mm format.',
      },
    },
    avoidNotes: {
      type: String,
      trim: true,
    },
    durationMonths: {
      type: Number,
      required: true,
    },
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe'],
      default: 'mild',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HerbalRemedy', herbalRemedySchema);