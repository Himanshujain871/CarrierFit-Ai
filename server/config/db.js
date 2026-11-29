/**
 * server/config/db.js
 * MongoDB connection with Mongoose.
 * Exits the process on fatal connection errors.
 */
const dns = require('dns');
const mongoose = require('mongoose');
const logger = require('../utils/logger');

// Use Google Public DNS so Node's c-ares resolver can handle SRV lookups
// (the default local DNS may not support SRV queries from c-ares)
dns.setServers(['8.8.8.8', '8.8.4.4']);

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    logger.error('MONGO_URI is not defined in environment variables');
    process.exit(1);
  }

  const opts = {
    autoIndex: process.env.NODE_ENV !== 'production',
  };

  try {
    const conn = await mongoose.connect(uri, opts);
    logger.info(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    logger.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

// Handle post-initial connection errors
mongoose.connection.on('error', (err) => {
  logger.error(`Mongoose runtime error: ${err.message}`);
});

mongoose.connection.on('disconnected', () => {
  logger.warn('Mongoose disconnected');
});

module.exports = connectDB;
