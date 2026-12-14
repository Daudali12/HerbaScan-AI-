const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const createError = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });

const normalizeAllergies = (value) => {
  if (value === undefined || value === null) {
    return [];
  }

  const entries = Array.isArray(value) ? value : [value];
  if (entries.some((entry) => typeof entry !== 'string')) {
    throw createError(400, 'Allergies must be strings or a comma-separated string.');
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

const createToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw createError(500, 'JWT_SECRET is not configured.');
  }

  return jwt.sign({ sub: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

const serializeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  allergies: user.allergies,
});

const register = async (req, res) => {
  const { name, email, password, allergies } = req.body || {};

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== 'string' ||
    !password
  ) {
    throw createError(400, 'Name, valid email, and password are required.');
  }

  const normalizedAllergies = normalizeAllergies(allergies);
  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: hashedPassword,
    allergies: normalizedAllergies,
  });

  return res.status(201).json({
    user: serializeUser(user),
    token: createToken(user._id),
  });
};

const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw createError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw createError(401, 'Invalid email or password.');
  }

  return res.json({
    user: serializeUser(user),
    token: createToken(user._id),
  });
};

const getMe = (req, res) => res.json(req.user);

module.exports = { register, login, getMe };