/**
 * server/middleware/validate.js
 * Joi request validation middleware factory.
 * Usage: router.post('/path', validate(schema), controller)
 *
 * @param {import('joi').ObjectSchema} schema - Joi schema for req.body
 * @returns {Function} Express middleware
 */
const AppError = require('../utils/AppError');

const validate = (schema) => (req, _res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,      // collect all errors at once
    stripUnknown: true,     // remove unexpected fields
    convert: true,          // coerce types where possible
  });

  if (error) {
    const details = error.details.map((d) => ({
      field: d.path.join('.'),
      message: d.message.replace(/['"]/g, ''),
    }));
    return next(new AppError('Validation error', 400, details));
  }

  // Replace body with sanitized + coerced values
  req.body = value;
  next();
};

module.exports = validate;
