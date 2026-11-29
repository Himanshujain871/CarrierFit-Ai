/**
 * server/models/InterviewSet.js
 * Stores a generated set of interview questions for a resume + role.
 */
const mongoose = require('mongoose');

// ─── Single Question Sub-schema ───────────────────────────────────────────────
const QuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    category: {
      type: String,
      enum: ['technical', 'project', 'behavioral', 'situational', 'role-specific'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    // Hint on what the interviewer is assessing
    hint: { type: String, default: null },
    // Structured outline of an ideal answer
    sampleAnswer: { type: String, default: null },
    // For practice mode: user's typed answer
    userAnswer: { type: String, default: null },
    // AI feedback on the user's answer (practice mode)
    feedback: {
      score: { type: Number, min: 0, max: 10, default: null },
      strengths: [String],
      improvements: [String],
      suggestedAnswer: { type: String, default: null },
    },
  },
  { _id: true }
);

// ─── Main Schema ──────────────────────────────────────────────────────────────
const InterviewSetSchema = new mongoose.Schema(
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
    questions: {
      type: [QuestionSchema],
      default: [],
    },
    // User-defined name/label
    title: {
      type: String,
      default: null,
    },
    // Aggregated stats
    stats: {
      total: { type: Number, default: 0 },
      byCategory: { type: Map, of: Number, default: {} },
      byDifficulty: { type: Map, of: Number, default: {} },
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    aiProvider: { type: String, default: null },
    aiModel: { type: String, default: null },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
InterviewSetSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('InterviewSet', InterviewSetSchema);
