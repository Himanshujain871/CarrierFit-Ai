/**
 * server/models/Analysis.js
 * Stores the full ATS analysis result for a resume + target role combination.
 */
const mongoose = require('mongoose');

// ─── Section Score Sub-schema ─────────────────────────────────────────────────
const SectionScoreSchema = new mongoose.Schema(
  {
    formatting: { type: Number, min: 0, max: 100, default: 0 },
    keywords: { type: Number, min: 0, max: 100, default: 0 },
    experience: { type: Number, min: 0, max: 100, default: 0 },
    skills: { type: Number, min: 0, max: 100, default: 0 },
    education: { type: Number, min: 0, max: 100, default: 0 },
    impact: { type: Number, min: 0, max: 100, default: 0 },  // achievements / metrics
  },
  { _id: false }
);

// ─── Main Schema ──────────────────────────────────────────────────────────────
const AnalysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
    },
    targetRole: {
      type: String,
      required: true,
      trim: true,
    },
    jobDescription: {
      type: String,
      default: null,
    },

    // ── AI Result ─────────────────────────────────────────────────────────────
    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    sectionScores: {
      type: SectionScoreSchema,
      required: true,
    },
    matchedKeywords: {
      type: [String],
      default: [],
    },
    missingKeywords: {
      type: [String],
      default: [],
    },
    strengths: {
      type: [String],
      default: [],
    },
    weaknesses: {
      type: [String],
      default: [],
    },
    skillGaps: {
      type: [String],
      default: [],
    },
    // Detailed AI narrative
    summary: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    error: { type: String, default: null },

    // AI provider metadata
    aiProvider: { type: String, default: null },
    aiModel: { type: String, default: null },
    tokensUsed: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
AnalysisSchema.index({ user: 1, createdAt: -1 });
AnalysisSchema.index({ resume: 1 });

module.exports = mongoose.model('Analysis', AnalysisSchema);
