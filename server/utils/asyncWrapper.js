/**
 * server/utils/asyncWrapper.js
 * Wraps async route handlers to avoid try/catch boilerplate.
 * Errors are forwarded to Express's next() error handler.
 *
 * @param {Function} fn - Async route handler
 * @returns {Function} Express middleware function
 */
const asyncWrapper = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncWrapper;
