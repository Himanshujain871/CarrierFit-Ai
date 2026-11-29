/**
 * server/models/Resume.js
 * Stores uploaded resume metadata + parsed structured content.
 * The raw file path is stored for reference; parsed JSON is the main payload.
 */
const mongoose = require('mongoose');

// ─── Sub-schemas ─────────────────────────────────────────────────────────────

const ContactSchema = new mongoose.Schema(
  {
    email: { type: String, default: null },
    phone: { type: String, default: null },
    linkedin: { type: String, default: null },
    github: { type: String, default: null },
    portfolio: { type: String, default: null },
    location: { type: String, default: null },
  },
  { _id: false }
);

const EducationSchema = new mongoose.Schema(
  {
    institution: { type: String },
    degree: { type: String },
    field: { type: String },
    startDate: { type: String },
    endDate: { type: String },
    grade: { type: String },
    highlights: [String],
  },
  { _id: false }
);

const ExperienceSchema = new mongoose.Schema(
  {
    company: { type: String },
    title: { type: String },
    location: { type: String },
    startDate: { type: String },
    endDate: { type: String },
    current: { type: Boolean, default: false },
    bullets: [String],
  },
  { _id: false }
);

const ProjectSchema = new mongoose.Schema(
  {
    name: { type: String },
    description: { type: String },
    techStack: [String],
    link: { type: String, default: null },
    highlights: [String],
  },
  { _id: false }
);

const CertificationSchema = new mongoose.Schema(
  {
    name: { type: String },
    issuer: { type: String },
    date: { type: String },
    link: { type: String, default: null },
  },
  { _id: false }
);

// ─── Main Schema ──────────────────────────────────────────────────────────────

const ResumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // Original file metadata
    originalName: { type: String, required: true },
    fileName: { type: String, required: true },   // UUID filename on disk
    filePath: { type: String, required: true },   // Absolute server path
    fileType: {
      type: String,
      enum: ['pdf', 'docx'],
      required: true,
    },
    fileSize: { type: Number, required: true },   // Bytes

    // Parsed structured content
    parsed: {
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

    rawText: { type: String, default: '' },       // Full extracted text
    parseStatus: {
      type: String,
      enum: ['pending', 'success', 'failed', 'empty'],
      default: 'pending',
    },
    parseError: { type: String, default: null },
    label: { type: String, default: 'My Resume' }, // User-editable label
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// ─── Virtuals ─────────────────────────────────────────────────────────────────
ResumeSchema.virtual('fileSizeMB').get(function () {
  return (this.fileSize / (1024 * 1024)).toFixed(2);
});

// ─── Indexes ──────────────────────────────────────────────────────────────────
ResumeSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Resume', ResumeSchema);
