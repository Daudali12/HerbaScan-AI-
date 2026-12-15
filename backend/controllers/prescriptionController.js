const mongoose = require('mongoose');
const HerbalRemedy = require('../models/HerbalRemedy');
const Reminder = require('../models/Reminder');
const ScanHistory = require('../models/ScanHistory');
const { analyzeFaceImages } = require('../services/geminiService');

const REMINDER_TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const MAX_REMINDER_TIMES = 6;

const createError = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const addMonths = (date, months) => {
  const result = new Date(date);
  const dayOfMonth = result.getDate();

  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDayOfMonth = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0
  ).getDate();
  result.setDate(Math.min(dayOfMonth, lastDayOfMonth));

  return result;
};

const analyzeFace = async (req, res, next) => {
  try {
    const images = req.body && req.body.images;
    const angles = ['top', 'left', 'right', 'bottom'];

    if (
      !images ||
      typeof images !== 'object' ||
      Array.isArray(images) ||
      angles.some((angle) => typeof images[angle] !== 'string' || !images[angle])
    ) {
      throw createError(400, 'JPEG images for top, left, right, and bottom angles are required.');
    }

    const result = await analyzeFaceImages(images);
    return res.json(result);
  } catch (error) {
    if (!Number.isInteger(error?.statusCode) || error.statusCode >= 500) {
      const exactMessage =
        error?.cause instanceof Error
          ? error.cause.message
          : error instanceof Error
            ? error.message
            : String(error);
      console.error('Prescription face analysis failed:', {
        statusCode: error?.statusCode || 500,
        providerStatus: error?.providerStatus || null,
        message: exactMessage,
      });
    }
    return next(error);
  }
};

const generatePrescription = async (req, res) => {
  const {
    detectedIllness,
    userConfirmed,
    excludedRemedyIds = [],
  } = req.body || {};

  if (typeof detectedIllness !== 'string' || !detectedIllness.trim()) {
    throw createError(400, 'A detected illness is required.');
  }
  if (typeof userConfirmed !== 'boolean') {
    throw createError(400, 'userConfirmed must be a boolean.');
  }
  if (
    !Array.isArray(excludedRemedyIds) ||
    excludedRemedyIds.some(
      (id) => typeof id !== 'string' || !mongoose.isValidObjectId(id)
    )
  ) {
    throw createError(400, 'excludedRemedyIds must contain valid remedy IDs.');
  }

  const illness = detectedIllness.trim();
  if (!userConfirmed) {
    await ScanHistory.create({
      userId: req.user._id,
      detectedIllness: illness,
      userConfirmed: false,
    });

    return res.status(200).json({
      confirmed: false,
      message: 'Detection discarded based on user confirmation.',
    });
  }

  const allergies = (req.user.allergies || [])
    .map((allergy) => allergy.trim().toLowerCase())
    .filter(Boolean);
  const query = {
    illness: new RegExp(`^${escapeRegex(illness)}$`, 'i'),
    _id: { $nin: excludedRemedyIds },
  };

  if (allergies.length > 0) {
    query.$nor = allergies.map((allergy) => ({
      allergens: new RegExp(`^${escapeRegex(allergy)}$`, 'i'),
    }));
  }

  const remedy = await HerbalRemedy.findOne(query);
  if (!remedy) {
    return res.status(200).json({
      confirmed: true,
      safeRemedyFound: false,
      message: 'No allergy-safe herbal remedy found for your profile.',
    });
  }

  const startDate = new Date();
  const endDate = addMonths(startDate, remedy.durationMonths);
  await ScanHistory.create({
    userId: req.user._id,
    detectedIllness: illness,
    userConfirmed: true,
    prescribedRemedyId: remedy._id,
  });
  const reminder = await Reminder.create({
    userId: req.user._id,
    remedyId: remedy._id,
    herbName: remedy.herbName,
    illness: remedy.illness,
    dosageQuantity: remedy.dosageQuantity,
    usageInstructions: remedy.usageInstructions,
    reminderTimes: remedy.applicationTimes,
    startDate,
    endDate,
    isActive: true,
  });

  return res.status(200).json({
    confirmed: true,
    safeRemedyFound: true,
    remedy,
    reminder,
    userAllergies: req.user.allergies,
  });
};

const getPrescriptionHistory = async (req, res) => {
  const [scanHistory, reminders, pausedReminders] = await Promise.all([
    ScanHistory.find({ userId: req.user._id })
      .sort({ scannedAt: -1 })
      .limit(20)
      .populate('prescribedRemedyId'),
    Reminder.find({ userId: req.user._id, isActive: true }).sort({
      startDate: -1,
    }),
    Reminder.find({ userId: req.user._id, isActive: false })
      .sort({ startDate: -1 })
      .limit(50),
  ]);

  return res.json({ scanHistory, reminders, pausedReminders });
};

const toggleReminder = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw createError(400, 'Invalid reminder ID.');
  }

  const reminder = await Reminder.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!reminder) {
    throw createError(404, 'Reminder not found.');
  }

  reminder.isActive = !reminder.isActive;
  await reminder.save();

  return res.json({ reminder });
};

const updateReminderTimes = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw createError(400, 'Invalid reminder ID.');
  }

  const { reminderTimes } = req.body || {};
  if (
    !Array.isArray(reminderTimes) ||
    reminderTimes.length === 0 ||
    reminderTimes.length > MAX_REMINDER_TIMES ||
    reminderTimes.some(
      (time) => typeof time !== 'string' || !REMINDER_TIME_PATTERN.test(time)
    ) ||
    new Set(reminderTimes).size !== reminderTimes.length
  ) {
    throw createError(
      400,
      `Provide 1 to ${MAX_REMINDER_TIMES} unique reminder times in HH:mm format.`
    );
  }

  const reminder = await Reminder.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!reminder) {
    throw createError(404, 'Reminder not found.');
  }

  reminder.reminderTimes = [...reminderTimes].sort();
  await reminder.save();

  return res.json({ reminder });
};

module.exports = {
  analyzeFace,
  generatePrescription,
  getPrescriptionHistory,
  toggleReminder,
  updateReminderTimes,
};