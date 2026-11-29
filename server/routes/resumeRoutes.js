/**
 * server/routes/resumeRoutes.js
 * Resume upload, listing, and deletion routes.
 */
const express = require('express');
const router = express.Router();

const resumeController = require('../controllers/resumeController');
const authenticate = require('../middleware/authenticate');
const { upload } = require('../config/multer');

// All resume routes require authentication
router.use(authenticate);

// POST /api/resume/upload – upload + parse a resume
router.post('/upload', upload.single('resume'), resumeController.uploadResume);

// GET /api/resume – list user's resumes
router.get('/', resumeController.listResumes);

// GET /api/resume/:id – get a single resume
router.get('/:id', resumeController.getResume);

// DELETE /api/resume/:id – delete a resume + file
router.delete('/:id', resumeController.deleteResume);

module.exports = router;
