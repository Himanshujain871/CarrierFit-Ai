/**
 * server/routes/interviewRoutes.js
 * Interview question generation routes.
 */
const express = require('express');
const router = express.Router();

const interviewController = require('../controllers/interviewController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const { generateSchema, evaluateSchema } = require('../validators/interviewValidator');

router.use(authenticate);

// POST /api/interview/generate
router.post('/generate', validate(generateSchema), interviewController.generateQuestions);

// POST /api/interview/evaluate (practice mode)
router.post('/evaluate', validate(evaluateSchema), interviewController.evaluateAnswer);

// GET /api/interview/history
router.get('/history', interviewController.getHistory);

// GET /api/interview/:id
router.get('/:id', interviewController.getInterviewSet);

// DELETE /api/interview/:id
router.delete('/:id', interviewController.deleteInterviewSet);

module.exports = router;
