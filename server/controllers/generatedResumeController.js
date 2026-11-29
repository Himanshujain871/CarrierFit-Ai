/**
 * server/controllers/generatedResumeController.js
 * Generates role-tailored resumes via AI and exports them as PDF.
 */
const GeneratedResume = require('../models/GeneratedResume');
const Resume = require('../models/Resume');
const AppError = require('../utils/AppError');
const { sendSuccess, sendCreated, sendList } = require('../utils/responseHelper');
const aiService = require('../services/aiService');
const pdfService = require('../services/pdfService');
const prompts = require('../prompts');
const logger = require('../utils/logger');

// ─── POST /api/generate-resume ────────────────────────────────────────────────
exports.generateResume = async (req, res, next) => {
  const { resumeId, targetRole, jobDescription, template } = req.body;

  const sourceResume = await Resume.findOne({ _id: resumeId, user: req.user._id });
  if (!sourceResume) {
    return next(new AppError('Source resume not found.', 404));
  }

  logger.info(`Generating resume for role: ${targetRole}, template: ${template}`);

  const generatedResume = await GeneratedResume.create({
    user: req.user._id,
    sourceResume: resumeId,
    targetRole,
    jobDescription: jobDescription || null,
    template: template || 'modern',
    title: `${targetRole} Resume – ${new Date().toLocaleDateString()}`,
    status: 'pending',
  });

  try {
    const prompt = prompts.generateResume(
      sourceResume.parsed,
      sourceResume.rawText,
      targetRole,
      jobDescription,
      template
    );

    const result = await aiService.callWithRetry(prompt, 'GENERATE_RESUME');

    if (!result.content) {
      throw new Error('AI response missing content object');
    }

    Object.assign(generatedResume, {
      content: result.content,
      status: 'completed',
      aiProvider: result._meta?.provider,
      aiModel: result._meta?.model,
    });

    await generatedResume.save();
    logger.info(`Resume generated: ${generatedResume._id}`);
  } catch (err) {
    generatedResume.status = 'failed';
    await generatedResume.save();
    logger.error(`Resume generation failed: ${err.message}`);
    return next(new AppError('Resume generation failed. Please try again.', 500));
  }

  sendCreated(res, { generatedResume }, 'Resume generated successfully');
};

// ─── GET /api/generate-resume/history/all ─────────────────────────────────────
exports.getHistory = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 10);

  const filter = { user: req.user._id };

  const [items, total] = await Promise.all([
    GeneratedResume.find(filter)
      .select('-content')
      .populate('sourceResume', 'originalName label')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    GeneratedResume.countDocuments(filter),
  ]);

  sendList(res, items, total, page, limit, 'Generated resume history retrieved');
};

// ─── GET /api/generate-resume/:id ─────────────────────────────────────────────
exports.getGeneratedResume = async (req, res, next) => {
  const item = await GeneratedResume.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('sourceResume', 'originalName label');

  if (!item) {
    return next(new AppError('Generated resume not found.', 404));
  }

  sendSuccess(res, { generatedResume: item }, 'Generated resume retrieved');
};

// ─── PATCH /api/generate-resume/:id ──────────────────────────────────────────
exports.updateResume = async (req, res, next) => {
  const item = await GeneratedResume.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) {
    return next(new AppError('Generated resume not found.', 404));
  }

  // Only allow updating content and template
  if (req.body.content) {
    item.content = { ...item.content.toObject(), ...req.body.content };
    item.isEdited = true;
  }
  if (req.body.template) {
    item.template = req.body.template;
  }
  if (req.body.title) {
    item.title = req.body.title;
  }

  await item.save();
  sendSuccess(res, { generatedResume: item }, 'Resume updated successfully');
};

// ─── GET /api/generate-resume/:id/pdf ────────────────────────────────────────
exports.downloadPDF = async (req, res, next) => {
  const item = await GeneratedResume.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!item) {
    return next(new AppError('Generated resume not found.', 404));
  }
  if (item.status !== 'completed') {
    return next(new AppError('Resume is not ready for export yet.', 422));
  }

  logger.info(`PDF export requested for generated resume ${item._id}`);

  try {
    const pdfBuffer = await pdfService.generatePDF(item.content, item.template);

    // Increment export counter
    item.pdfExports += 1;
    await item.save();

    const filename = `${item.targetRole.replace(/\s+/g, '_')}_Resume.pdf`;
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdfBuffer.length,
    });

    res.end(pdfBuffer);
  } catch (err) {
    logger.error(`PDF generation failed: ${err.message}`);
    return next(new AppError('PDF generation failed. Please try again.', 500));
  }
};

// ─── DELETE /api/generate-resume/:id ─────────────────────────────────────────
exports.deleteResume = async (req, res, next) => {
  const item = await GeneratedResume.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) {
    return next(new AppError('Generated resume not found.', 404));
  }

  await item.deleteOne();
  sendSuccess(res, {}, 'Generated resume deleted');
};
