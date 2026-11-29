/**
 * server/validators/generatedResumeValidator.js
 */
const Joi = require('joi');

const ROLES = [
  'MERN Developer',
  'Data Analyst',
  'Java Developer',
  'UI/UX Designer',
  'Software Tester',
  'Python Developer',
  'DevOps Engineer',
  'Machine Learning Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Mobile Developer',
  'Cloud Architect',
  'Business Analyst',
  'Product Manager',
];

const generateResumeSchema = Joi.object({
  resumeId: Joi.string().hex().length(24).required().messages({
    'any.required': 'resumeId is required',
  }),
  targetRole: Joi.string().min(2).max(100).trim().required(),
  jobDescription: Joi.string().max(5000).trim().allow('', null).optional(),
  template: Joi.string().valid('modern', 'classic', 'minimal').default('modern'),
  customRole: Joi.string().max(100).trim().allow('', null).optional(),
});

module.exports = { generateResumeSchema, ROLES };
