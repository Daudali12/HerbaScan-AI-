const User = require('../models/User');

const createError = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });

const normalizeAllergies = (value) => {
  if (!Array.isArray(value) && typeof value !== 'string') {
    throw createError(400, 'Allergies must be an array or a comma-separated string.');
  }

  const entries = Array.isArray(value) ? value : [value];
  if (entries.some((entry) => typeof entry !== 'string')) {
    throw createError(400, 'Allergies must contain only strings.');
  }

  return [
    ...new Set(
      entries
        .flatMap((entry) => entry.split(','))
        .map((allergy) => allergy.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];
};

const getAllergies = (req, res) =>
  res.json({ allergies: req.user.allergies });

const updateAllergies = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { allergies: normalizeAllergies(req.body && req.body.allergies) } },
    { new: true, runValidators: true }
  ).select('allergies');

  if (!user) {
    throw createError(404, 'User not found.');
  }

  return res.json({ allergies: user.allergies });
};

module.exports = { getAllergies, updateAllergies };