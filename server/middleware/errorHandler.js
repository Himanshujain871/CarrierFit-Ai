/**
 * server/middleware/errorHandler.js
 * Centralized Express error handling middleware.
 * Handles: AppError, Mongoose errors, JWT errors, Multer errors.
 */
const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

// ─── Mongoose error converters ────────────────────────────────────────────────
const handleCastError = (err) =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

const handleDuplicateKey = (err) => {
  const field = Object.keys(err.keyValue)[0];
  return new AppError(`'${err.keyValue[field]}' already exists for field '${field}'`, 409);
};

const handleValidationError = (err) => {
  const messages = Object.values(err.errors)
    .map((e) => e.message)
    .join('. ');
  return new AppError(`Validation failed: ${messages}`, 400);
};

// ─── JWT error converters ─────────────────────────────────────────────────────
const handleJWTError = () => new AppError('Invalid token. Please log in again.', 401);
const handleJWTExpiredError = () => new AppError('Token expired. Please log in again.', 401);

// ─── Multer error converter ───────────────────────────────────────────────────
const handleMulterError = (err) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return new AppError(
      `File too large. Maximum size is ${process.env.MAX_FILE_SIZE_MB || 5} MB.`,
      400
    );
  }
  return new AppError(err.message || 'File upload error', 400);
};

// ─── Dev vs Prod response ─────────────────────────────────────────────────────
const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    details: err.details,
    stack: err.stack,
  });
};

const sendErrorProd = (err, res) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      ...(err.details && { details: err.details }),
    });
  } else {
    // Don't leak internal errors to client in production
    logger.error('Non-operational error:', err);
    res.status(500).json({
      status: 'error',
      message: 'Something went wrong. Please try again later.',
    });
  }
};

// ─── Main error handler ───────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  logger.error(`[${req.method} ${req.path}] ${err.message}`, {
    statusCode: err.statusCode,
    stack: err.stack,
  });

  let error = err;

  // Convert known error types to AppError
  if (err instanceof mongoose.Error.CastError) { error = handleCastError(err); }
  else if (err.code === 11000) { error = handleDuplicateKey(err); }
  else if (err instanceof mongoose.Error.ValidationError) { error = handleValidationError(err); }
  else if (err.name === 'JsonWebTokenError') { error = handleJWTError(); }
  else if (err.name === 'TokenExpiredError') { error = handleJWTExpiredError(); }
  else if (err.name === 'MulterError') { error = handleMulterError(err); }
  // Multer file filter errors arrive as plain Error with isOperational undefined
  else if (!err.isOperational && err.statusCode === undefined) {
    error = new AppError(err.message || 'Internal server error', 500);
    error.isOperational = false;
  }

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(error, res);
  } else {
    sendErrorProd(error, res);
  }
};

module.exports = errorHandler;
