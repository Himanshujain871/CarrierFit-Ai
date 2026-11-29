/**
 * server/routes/analysisRoutes.js
 * Resume analysis routes.
 */
const express = require('express');
const router = express.Router();

const analysisController = require('../controllers/analysisController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const { analyzeSchema } = require('../validators/analysisValidator');

router.use(authenticate);

// POST /api/analysis/:resumeId – run AI analysis
router.post('/:resumeId', validate(analyzeSchema), analysisController.analyzeResume);

// GET /api/analysis/history – user's analysis history
router.get('/history/all', analysisController.getHistory);

// GET /api/analysis/:id – get a specific analysis
router.get('/:id', analysisController.getAnalysis);

// DELETE /api/analysis/:id
router.delete('/:id', analysisController.deleteAnalysis);

module.exports = router;
