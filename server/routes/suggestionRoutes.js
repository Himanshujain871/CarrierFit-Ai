/**
 * server/routes/suggestionRoutes.js
 * Resume improvement suggestion routes.
 */
const express = require('express');
const router = express.Router();

const suggestionController = require('../controllers/suggestionController');
const authenticate = require('../middleware/authenticate');

router.use(authenticate);

// POST /api/suggestions/:resumeId
router.post('/:resumeId', suggestionController.generateSuggestions);

// GET /api/suggestions/history
router.get('/history/all', suggestionController.getHistory);

// GET /api/suggestions/:id
router.get('/:id', suggestionController.getSuggestion);

// DELETE /api/suggestions/:id
router.delete('/:id', suggestionController.deleteSuggestion);

module.exports = router;
