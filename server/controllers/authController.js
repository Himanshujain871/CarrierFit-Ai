/**
 * server/controllers/authController.js
 * Handles user registration, login, profile retrieval, and updates.
 * JWT is returned in the response body (Bearer token strategy).
 */
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { sendSuccess, sendCreated } = require('../utils/responseHelper');
const logger = require('../utils/logger');

// ─── Helper: build and send token response ────────────────────────────────────
const sendTokenResponse = (user, statusCode, res, message) => {
  const token = user.generateJWT();

  // Update lastLogin timestamp without triggering password rehash
  User.findByIdAndUpdate(user._id, { lastLogin: new Date() }, { new: false }).exec();

  res.status(statusCode).json({
    status: 'success',
    message,
    token,
    data: { user },
  });
};

// ─── POST /api/auth/register ──────────────────────────────────────────────────
exports.register = async (req, res, next) => {
  const { name, email, password } = req.body;

  // Check for existing account
  const existing = await User.findOne({ email });
  if (existing) {
    return next(new AppError('An account with this email already exists.', 409));
  }

  const user = await User.create({ name, email, password });
  logger.info(`New user registered: ${email}`);

  sendTokenResponse(user, 201, res, 'Account created successfully');
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  // Explicitly select password (it's excluded by default)
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated. Please contact support.', 403));
  }

  logger.info(`User logged in: ${email}`);
  sendTokenResponse(user, 200, res, 'Login successful');
};

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  // req.user is attached by authenticate middleware
  sendSuccess(res, { user: req.user }, 'Profile retrieved');
};

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
exports.logout = async (_req, res) => {
  // With Bearer tokens we simply instruct the client to discard the token.
  // If using httpOnly cookies, we'd clear them here.
  sendSuccess(res, {}, 'Logged out successfully');
};

// ─── PATCH /api/auth/profile ──────────────────────────────────────────────────
exports.updateProfile = async (req, res, next) => {
  const ALLOWED = ['name', 'targetRole', 'avatar'];

  // Build update object with only allowed fields
  const updates = {};
  ALLOWED.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  if (Object.keys(updates).length === 0) {
    return next(new AppError('No valid fields provided to update.', 400));
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    updates,
    { new: true, runValidators: true }
  );

  sendSuccess(res, { user: updatedUser }, 'Profile updated successfully');
};
