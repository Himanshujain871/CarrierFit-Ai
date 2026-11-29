/**
 * server/controllers/suggestionController.js
 * Generates section-by-section resume improvement suggestions via AI.
 */
const mongoose = require('mongoose');
const Resume = require('../models/Resume');
const AppError = require('../utils/AppError');
const { sendSuccess, sendCreated, sendList } = require('../utils/responseHelper');
const aiService = require('../services/aiService');
const prompts = require('../prompts');
const logger = require('../utils/logger');

// ─── Inline model for Suggestion (no separate file needed at this scale) ──────
const SuggestionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
    targetRole: { type: String, default: null },
    suggestions: {
      summary: { type: mongoose.Schema.Types.Mixed, default: null },
      experience: { type: [mongoose.Schema.Types.Mixed], default: [] },
      skills: { type: mongoose.Schema.Types.Mixed, default: null },
      education: { type: mongoose.Schema.Types.Mixed, default: null },
      projects: { type: [mongoose.Schema.Types.Mixed], default: [] },
      formatting: { type: [mongoose.Schema.Types.Mixed], default: [] },
      general: { type: [mongoose.Schema.Types.Mixed], default: [] },
    },
    prioritySummary: {
      high: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      low: { type: Number, default: 0 },
    },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
    aiProvider: { type: String, default: null },
    aiModel: { type: String, default: null },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

const Suggestion = mongoose.models.Suggestion || mongoose.model('Suggestion', SuggestionSchema);

// ─── POST /api/suggestions/:resumeId ─────────────────────────────────────────
exports.generateSuggestions = async (req, res, next) => {
  const { resumeId } = req.params;
  const { targetRole } = req.body;

  const resume = await Resume.findOne({ _id: resumeId, user: req.user._id });
  if (!resume) {
    return next(new AppError('Resume not found.', 404));
  }
  if (resume.parseStatus !== 'success' && resume.parseStatus !== 'empty') {
    return next(new AppError('Resume has not been parsed yet. Please wait or re-upload.', 422));
  }

  logger.info(`Generating suggestions for resume ${resumeId}`);

  const suggestion = await Suggestion.create({
    user: req.user._id,
    resume: resumeId,
    targetRole: targetRole || null,
    status: 'pending',
  });

  try {
    const prompt = prompts.generateSuggestions(resume.parsed, resume.rawText, targetRole);
    const result = await aiService.callWithRetry(prompt, 'SUGGESTIONS');

    if (!result.suggestions) {
      throw new Error('AI response missing suggestions object');
    }

    // Count priorities
    const allSuggestions = [
      ...(result.suggestions.experience || []),
      ...(result.suggestions.formatting || []),
      ...(result.suggestions.general || []),
      ...(result.suggestions.projects || []),
    ];
    const prioritySummary = allSuggestions.reduce(
      (acc, s) => {
        const p = (s.priority || 'low').toLowerCase();
        if (p in acc) { acc[p]++; }
        return acc;
      },
      { high: 0, medium: 0, low: 0 }
    );

    Object.assign(suggestion, {
      suggestions: result.suggestions,
      prioritySummary,
      status: 'completed',
      aiProvider: result._meta?.provider,
      aiModel: result._meta?.model,
    });

    await suggestion.save();
    logger.info(`Suggestions generated for ${resumeId}`);
  } catch (err) {
    suggestion.status = 'failed';
    await suggestion.save();
    logger.error(`Suggestion generation failed: ${err.message}`);
    return next(new AppError('Suggestion generation failed. Please try again.', 500));
  }

  sendCreated(res, { suggestion }, 'Suggestions generated successfully');
};

// ─── GET /api/suggestions/history/all ────────────────────────────────────────
exports.getHistory = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 10);

  const filter = { user: req.user._id };

  const [items, total] = await Promise.all([
    Suggestion.find(filter)
      .select('-suggestions')
      .populate('resume', 'originalName label')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Suggestion.countDocuments(filter),
  ]);

  sendList(res, items, total, page, limit, 'Suggestion history retrieved');
};

// ─── GET /api/suggestions/:id ─────────────────────────────────────────────────
exports.getSuggestion = async (req, res, next) => {
  const item = await Suggestion.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('resume', 'originalName label');

  if (!item) {
    return next(new AppError('Suggestion set not found.', 404));
  }

  sendSuccess(res, { suggestion: item }, 'Suggestions retrieved');
};

// ─── DELETE /api/suggestions/:id ──────────────────────────────────────────────
exports.deleteSuggestion = async (req, res, next) => {
  const item = await Suggestion.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) {
    return next(new AppError('Suggestion set not found.', 404));
  }

  await item.deleteOne();
  sendSuccess(res, {}, 'Suggestion set deleted');
};
