/**
 * server/controllers/interviewController.js
 * Generates interview questions and evaluates practice answers using AI.
 */
const InterviewSet = require('../models/InterviewSet');
const Resume = require('../models/Resume');
const AppError = require('../utils/AppError');
const { sendSuccess, sendCreated, sendList } = require('../utils/responseHelper');
const aiService = require('../services/aiService');
const prompts = require('../prompts');
const logger = require('../utils/logger');

// ─── POST /api/interview/generate ─────────────────────────────────────────────
exports.generateQuestions = async (req, res, next) => {
  const { resumeId, targetRole, jobDescription, categories, count, difficulty } = req.body;

  const resume = await Resume.findOne({ _id: resumeId, user: req.user._id });
  if (!resume) {
    return next(new AppError('Resume not found.', 404));
  }

  logger.info(`Generating ${count} interview questions for role: ${targetRole}`);

  // Create pending record
  const interviewSet = await InterviewSet.create({
    user: req.user._id,
    resume: resumeId,
    targetRole,
    jobDescription: jobDescription || null,
    title: `${targetRole} Interview – ${new Date().toLocaleDateString()}`,
    status: 'pending',
  });

  try {
    const prompt = prompts.generateInterviewQuestions(
      resume.parsed,
      resume.rawText,
      targetRole,
      jobDescription,
      categories,
      count,
      difficulty
    );

    const result = await aiService.callWithRetry(prompt, 'INTERVIEW_QUESTIONS');

    if (!Array.isArray(result.questions)) {
      throw new Error('AI response missing questions array');
    }

    // Build stats
    const stats = { total: result.questions.length, byCategory: {}, byDifficulty: {} };
    result.questions.forEach((q) => {
      stats.byCategory[q.category] = (stats.byCategory[q.category] || 0) + 1;
      stats.byDifficulty[q.difficulty] = (stats.byDifficulty[q.difficulty] || 0) + 1;
    });

    Object.assign(interviewSet, {
      questions: result.questions,
      stats,
      status: 'completed',
      aiProvider: result._meta?.provider,
      aiModel: result._meta?.model,
    });

    await interviewSet.save();
    logger.info(`Generated ${result.questions.length} questions for set ${interviewSet._id}`);
  } catch (err) {
    interviewSet.status = 'failed';
    await interviewSet.save();
    logger.error(`Interview generation failed: ${err.message}`);
    return next(new AppError('Question generation failed. Please try again.', 500));
  }

  sendCreated(res, { interviewSet }, 'Interview questions generated successfully');
};

// ─── POST /api/interview/evaluate ─────────────────────────────────────────────
exports.evaluateAnswer = async (req, res, next) => {
  const { question, userAnswer, category, targetRole } = req.body;

  logger.info(`Evaluating answer for category: ${category}`);

  try {
    const prompt = prompts.evaluateAnswer(question, userAnswer, category, targetRole);
    const result = await aiService.callWithRetry(prompt, 'EVALUATE_ANSWER');

    sendSuccess(res, { evaluation: result }, 'Answer evaluated');
  } catch (err) {
    logger.error(`Answer evaluation failed: ${err.message}`);
    return next(new AppError('Evaluation failed. Please try again.', 500));
  }
};

// ─── GET /api/interview/history ───────────────────────────────────────────────
exports.getHistory = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 10);
  const skip = (page - 1) * limit;

  const filter = { user: req.user._id };

  const [sets, total] = await Promise.all([
    InterviewSet.find(filter)
      .select('-questions') // Exclude full question array in list view
      .populate('resume', 'originalName label')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    InterviewSet.countDocuments(filter),
  ]);

  sendList(res, sets, total, page, limit, 'Interview history retrieved');
};

// ─── GET /api/interview/:id ───────────────────────────────────────────────────
exports.getInterviewSet = async (req, res, next) => {
  const set = await InterviewSet.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('resume', 'originalName label');

  if (!set) {
    return next(new AppError('Interview set not found.', 404));
  }

  sendSuccess(res, { interviewSet: set }, 'Interview set retrieved');
};

// ─── DELETE /api/interview/:id ────────────────────────────────────────────────
exports.deleteInterviewSet = async (req, res, next) => {
  const set = await InterviewSet.findOne({ _id: req.params.id, user: req.user._id });
  if (!set) {
    return next(new AppError('Interview set not found.', 404));
  }

  await set.deleteOne();
  sendSuccess(res, {}, 'Interview set deleted');
};
