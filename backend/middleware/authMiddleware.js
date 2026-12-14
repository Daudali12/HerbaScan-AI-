const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const authorization = req.get('authorization');
  const match = authorization && /^Bearer\s+(\S+)$/i.exec(authorization.trim());

  if (!match) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  let payload;

  try {
    payload = jwt.verify(match[1], process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }

  if (
    !payload ||
    typeof payload === 'string' ||
    typeof payload.sub !== 'string' ||
    !mongoose.isValidObjectId(payload.sub)
  ) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }

  const user = await User.findById(payload.sub).select('-password');
  if (!user) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }

  req.user = user;
  return next();
};

module.exports = { protect };