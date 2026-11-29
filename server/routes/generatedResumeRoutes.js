/**
 * server/routes/generatedResumeRoutes.js
 * AI-generated resume routes.
 */
const express = require('express');
const router = express.Router();

const generatedResumeController = require('../controllers/generatedResumeController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const { generateResumeSchema } = require('../validators/generatedResumeValidator');

router.use(authenticate);

// POST /api/generate-resume
router.post('/', validate(generateResumeSchema), generatedResumeController.generateResume);

// GET /api/generate-resume/history
router.get('/history/all', generatedResumeController.getHistory);

// GET /api/generate-resume/:id
router.get('/:id', generatedResumeController.getGeneratedResume);

// PATCH /api/generate-resume/:id (update edited content)
router.patch('/:id', generatedResumeController.updateResume);

// GET /api/generate-resume/:id/pdf (download as PDF)
router.get('/:id/pdf', generatedResumeController.downloadPDF);

// DELETE /api/generate-resume/:id
router.delete('/:id', generatedResumeController.deleteResume);

module.exports = router;
