/**
 * server/controllers/analysisController.js
 * Handles ATS resume analysis using AI.
 */
const Analysis = require('../models/Analysis');
const Resume = require('../models/Resume');
const AppError = require('../utils/AppError');
const { sendSuccess, sendCreated, sendList } = require('../utils/responseHelper');
const aiService = require('../services/aiService');
const prompts = require('../prompts');
const logger = require('../utils/logger');

// ─── POST /api/analysis/:resumeId ────────────────────────────────────────────
exports.analyzeResume = async (req, res, next) => {
  const { resumeId } = req.params;
  const { targetRole, jobDescription } = req.body;

  // Fetch and verify resume ownership
  const resume = await Resume.findOne({ _id: resumeId, user: req.user._id });
  if (!resume) {
    return next(new AppError('Resume not found.', 404));
  }
  if (resume.parseStatus === 'failed') {
    return next(new AppError('Resume parsing failed. Please re-upload the file.', 422));
  }
  if (resume.parseStatus === 'empty') {
    return next(new AppError('Resume appears to be empty or scanned. Please upload a text-based PDF/DOCX.', 422));
  }

  logger.info(`Starting analysis for resume ${resumeId}, role: ${targetRole}`);

  // Create pending record
  const analysis = await Analysis.create({
    user: req.user._id,
    resume: resumeId,
    targetRole,
    jobDescription: jobDescription || null,
    overallScore: 0,
    sectionScores: {},
    status: 'pending',
  });

  try {
    const prompt = prompts.analyzeResume(resume.parsed, resume.rawText, targetRole, jobDescription);
    const result = await aiService.callWithRetry(prompt, 'ANALYZE_RESUME');

    // Validate required fields exist in AI response
    if (typeof result.overallScore !== 'number') {
      throw new Error('AI response missing overallScore');
    }

    // Persist result
    Object.assign(analysis, {
      overallScore: result.overallScore,
      sectionScores: result.sectionScores || {},
      matchedKeywords: result.matchedKeywords || [],
      missingKeywords: result.missingKeywords || [],
      strengths: result.strengths || [],
      weaknesses: result.weaknesses || [],
      skillGaps: result.skillGaps || [],
      summary: result.summary || null,
      status: 'completed',
      aiProvider: result._meta?.provider,
      aiModel: result._meta?.model,
      tokensUsed: result._meta?.tokensUsed || 0,
    });

    await analysis.save();
    logger.info(`Analysis completed for ${resumeId}: score ${result.overallScore}`);
  } catch (err) {
    analysis.status = 'failed';
    analysis.error = err.message;
    await analysis.save();
    logger.error(`Analysis failed for ${resumeId}: ${err.message}`);
    return next(new AppError('Analysis failed. Please try again.', 500));
  }

  sendCreated(res, { analysis }, 'Resume analysis completed');
};

// ─── GET /api/analysis/history/all ───────────────────────────────────────────
exports.getHistory = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 10);
  const skip = (page - 1) * limit;

  const filter = { user: req.user._id };

  const [analyses, total] = await Promise.all([
    Analysis.find(filter)
      .populate('resume', 'originalName fileType label')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Analysis.countDocuments(filter),
  ]);

  sendList(res, analyses, total, page, limit, 'Analysis history retrieved');
};

// ─── GET /api/analysis/:id ────────────────────────────────────────────────────
exports.getAnalysis = async (req, res, next) => {
  const analysis = await Analysis.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('resume', 'originalName fileType label parsed.name');

  if (!analysis) {
    return next(new AppError('Analysis not found.', 404));
  }

  sendSuccess(res, { analysis }, 'Analysis retrieved');
};

// ─── DELETE /api/analysis/:id ─────────────────────────────────────────────────
exports.deleteAnalysis = async (req, res, next) => {
  const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user._id });
  if (!analysis) {
    return next(new AppError('Analysis not found.', 404));
  }

  await analysis.deleteOne();
  sendSuccess(res, {}, 'Analysis deleted');
};
