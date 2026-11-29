/**
 * server/validators/interviewValidator.js
 */
const Joi = require('joi');

const CATEGORIES = ['technical', 'project', 'behavioral', 'situational', 'role-specific'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

const generateSchema = Joi.object({
  resumeId: Joi.string().hex().length(24).required().messages({
    'any.required': 'resumeId is required',
  }),
  targetRole: Joi.string().min(2).max(100).trim().required(),
  jobDescription: Joi.string().max(5000).trim().allow('', null).optional(),
  categories: Joi.array()
    .items(Joi.string().valid(...CATEGORIES))
    .min(1)
    .default(CATEGORIES),
  count: Joi.number().integer().min(5).max(30).default(10),
  difficulty: Joi.string()
    .valid(...DIFFICULTIES, 'mixed')
    .default('mixed'),
});

const evaluateSchema = Joi.object({
  question: Joi.string().min(5).max(500).required(),
  userAnswer: Joi.string().min(10).max(3000).required(),
  category: Joi.string().valid(...CATEGORIES).required(),
  targetRole: Joi.string().min(2).max(100).trim().required(),
});

module.exports = { generateSchema, evaluateSchema };
