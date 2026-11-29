/**
 * server/middleware/authenticate.js
 * JWT authentication middleware.
 * Reads the Bearer token from the Authorization header.
 * Attaches req.user = { id, email, role } on success.
 */
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const User = require('../models/User');

const authenticate = async (req, _res, next) => {
  // 1. Extract token
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    return next(new AppError('Authentication required. Please log in.', 401));
  }

  // 2. Verify token
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    // Specific JWT errors are caught in errorHandler.js
    return next(err);
  }

  // 3. Check if user still exists
  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    return next(new AppError('User no longer exists.', 401));
  }

  // 4. Attach user to request
  req.user = user;
  next();
};

module.exports = authenticate;
