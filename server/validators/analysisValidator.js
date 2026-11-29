/**
 * server/validators/analysisValidator.js
 */
const Joi = require('joi');

const analyzeSchema = Joi.object({
  targetRole: Joi.string().min(2).max(100).trim().required().messages({
    'any.required': 'Target job role is required',
  }),
  jobDescription: Joi.string().max(5000).trim().allow('', null).optional(),
});

module.exports = { analyzeSchema };
