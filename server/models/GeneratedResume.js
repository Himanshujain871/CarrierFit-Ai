/**
 * server/models/GeneratedResume.js
 * Stores AI-generated, role-tailored resumes.
 * Content is the full structured resume JSON that can be edited and exported.
 */
const mongoose = require('mongoose');

// ─── Re-use same sub-schemas as Resume model ──────────────────────────────────
const ContactSchema = new mongoose.Schema(
  {
    email: String,
    phone: String,
    linkedin: String,
    github: String,
    portfolio: String,
    location: String,
  },
  { _id: false }
);

const EducationSchema = new mongoose.Schema(
  {
    institution: String,
    degree: String,
    field: String,
    startDate: String,
    endDate: String,
    grade: String,
    highlights: [String],
  },
  { _id: false }
);

const ExperienceSchema = new mongoose.Schema(
  {
    company: String,
    title: String,
    location: String,
    startDate: String,
    endDate: String,
    current: { type: Boolean, default: false },
    bullets: [String],
  },
  { _id: false }
);

const ProjectSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    techStack: [String],
    link: { type: String, default: null },
    highlights: [String],
  },
  { _id: false }
);

const CertificationSchema = new mongoose.Schema(
  {
    name: String,
    issuer: String,
    date: String,
    link: { type: String, default: null },
  },
  { _id: false }
);

// ─── Main Schema ──────────────────────────────────────────────────────────────
const GeneratedResumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sourceResume: {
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
    template: {
      type: String,
      enum: ['modern', 'classic', 'minimal'],
      default: 'modern',
    },
    title: {
      type: String,
      default: null,
    },

    // The AI-generated and user-editable content
    content: {
      name: { type: String, default: null },
      contact: { type: ContactSchema, default: () => ({}) },
      summary: { type: String, default: null },
      skills: { type: [String], default: [] },
      education: { type: [EducationSchema], default: [] },
      experience: { type: [ExperienceSchema], default: [] },
      projects: { type: [ProjectSchema], default: [] },
      certifications: { type: [CertificationSchema], default: [] },
      languages: { type: [String], default: [] },
    },

    // Tracks if user has made manual edits
    isEdited: {
      type: Boolean,
      default: false,
    },

    // Tracks PDF export history
    pdfExports: {
      type: Number,
      default: 0,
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
GeneratedResumeSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('GeneratedResume', GeneratedResumeSchema);
