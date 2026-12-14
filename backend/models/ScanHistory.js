const mongoose = require('mongoose');

const scanHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  detectedIllness: {
    type: String,
    required: true,
    trim: true,
  },
  userConfirmed: {
    type: Boolean,
    required: true,
  },
  prescribedRemedyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HerbalRemedy',
  },
  scannedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('ScanHistory', scanHistorySchema);