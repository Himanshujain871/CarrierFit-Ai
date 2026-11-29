/**
 * server/controllers/resumeController.js
 * Handles resume upload, listing, retrieval, and deletion.
 * Parsing is delegated to parserService.
 */
const path = require('path');
const fs = require('fs');
const Resume = require('../models/Resume');
const AppError = require('../utils/AppError');
const { sendSuccess, sendCreated, sendList } = require('../utils/responseHelper');
const parserService = require('../services/parserService');
const logger = require('../utils/logger');

// ─── POST /api/resume/upload ──────────────────────────────────────────────────
exports.uploadResume = async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No file provided. Please upload a PDF or DOCX file.', 400));
  }

  const { originalname, filename, path: filePath, mimetype, size } = req.file;

  // Determine file type from mimetype
  const fileType =
    mimetype === 'application/pdf'
      ? 'pdf'
      : 'docx';

  logger.info(`Resume upload started: ${originalname} by user ${req.user._id}`);

  // Create a pending record first so the user gets instant feedback
  const resume = await Resume.create({
    user: req.user._id,
    originalName: originalname,
    fileName: filename,
    filePath,
    fileType,
    fileSize: size,
    parseStatus: 'pending',
    label: path.parse(originalname).name, // Use filename without ext as default label
  });

  // Run parsing asynchronously (but still await – we want results in the response)
  try {
    const { rawText, parsed, parseStatus } = await parserService.parseResume(filePath, fileType);

    resume.rawText = rawText;
    resume.parsed = parsed;
    resume.parseStatus = parseStatus;
    await resume.save();

    logger.info(`Resume parsed successfully: ${resume._id}`);
  } catch (err) {
    resume.parseStatus = 'failed';
    resume.parseError = err.message;
    await resume.save();
    logger.error(`Resume parsing failed for ${resume._id}: ${err.message}`);
    // Don't throw – still return the record so the user can see the error
  }

  sendCreated(res, { resume }, 'Resume uploaded and parsed successfully');
};

// ─── GET /api/resume ──────────────────────────────────────────────────────────
exports.listResumes = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 10);
  const skip = (page - 1) * limit;

  const filter = { user: req.user._id };

  const [resumes, total] = await Promise.all([
    Resume.find(filter)
      .select('-rawText -parsed.summary') // Exclude heavy fields in list view
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Resume.countDocuments(filter),
  ]);

  sendList(res, resumes, total, page, limit, 'Resumes retrieved');
};

// ─── GET /api/resume/:id ──────────────────────────────────────────────────────
exports.getResume = async (req, res, next) => {
  const resume = await Resume.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!resume) {
    return next(new AppError('Resume not found.', 404));
  }

  sendSuccess(res, { resume }, 'Resume retrieved');
};

// ─── DELETE /api/resume/:id ───────────────────────────────────────────────────
exports.deleteResume = async (req, res, next) => {
  const resume = await Resume.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!resume) {
    return next(new AppError('Resume not found.', 404));
  }

  // Delete the physical file from disk
  if (fs.existsSync(resume.filePath)) {
    try {
      fs.unlinkSync(resume.filePath);
      logger.info(`Deleted file: ${resume.filePath}`);
    } catch (err) {
      logger.warn(`Could not delete file ${resume.filePath}: ${err.message}`);
    }
  }

  await resume.deleteOne();

  sendSuccess(res, {}, 'Resume deleted successfully');
};
