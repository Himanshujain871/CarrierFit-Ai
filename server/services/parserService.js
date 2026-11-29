/**
 * server/services/parserService.js
 * Extracts raw text from PDF or DOCX files, then uses an AI call
 * to convert that raw text into a structured resume JSON.
 *
 * Handles edge cases:
 *  - Scanned PDFs (empty text content)
 *  - Corrupted files
 *  - DOCX with embedded images only
 */
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const logger = require('../utils/logger');
const AppError = require('../utils/AppError');
const aiService = require('./aiService');
const prompts = require('../prompts');

// ─── Constants ────────────────────────────────────────────────────────────────
const MIN_TEXT_LENGTH = 50; // Fewer chars = probably a scanned PDF

// ─── Raw Text Extraction ──────────────────────────────────────────────────────

/**
 * Extract plain text from a PDF file.
 * @param {string} filePath
 * @returns {Promise<string>}
 */
const extractFromPDF = async (filePath) => {
  try {
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer, {
      // Preserve line breaks for better parsing
      pagerender: (pageData) => {
        const renderOptions = {
          normalizeWhitespace: false,
          disableCombineTextItems: false,
        };
        return pageData.getTextContent(renderOptions).then((textContent) => {
          let lastY;
          let text = '';
          for (const item of textContent.items) {
            if (lastY !== item.transform[5] && lastY !== undefined) {
              text += '\n';
            }
            text += item.str;
            lastY = item.transform[5];
          }
          return text;
        });
      },
    });

    return data.text || '';
  } catch (err) {
    logger.error(`PDF extraction error: ${err.message}`);
    throw new AppError(`Failed to read PDF file: ${err.message}`, 422);
  }
};

/**
 * Extract plain text from a DOCX file using mammoth.
 * @param {string} filePath
 * @returns {Promise<string>}
 */
const extractFromDOCX = async (filePath) => {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    if (result.messages && result.messages.length > 0) {
      logger.warn(`Mammoth warnings for ${path.basename(filePath)}: ${result.messages.length} messages`);
    }
    return result.value || '';
  } catch (err) {
    logger.error(`DOCX extraction error: ${err.message}`);
    throw new AppError(`Failed to read DOCX file: ${err.message}`, 422);
  }
};

/**
 * Route extraction to the correct parser based on file extension.
 * @param {string} filePath
 * @param {string} fileType - 'pdf' | 'docx'
 * @returns {Promise<string>} raw text
 */
const extractRawText = async (filePath, fileType) => {
  if (fileType === 'pdf') {
    return extractFromPDF(filePath);
  } else if (fileType === 'docx') {
    return extractFromDOCX(filePath);
  }
  throw new AppError(`Unsupported file type: ${fileType}`, 400);
};

// ─── Structured Parsing ───────────────────────────────────────────────────────

/**
 * Convert raw resume text into a structured JSON object via AI.
 * Falls back to a minimal object if AI fails or text is too short.
 *
 * @param {string} rawText
 * @returns {Promise<object>} Structured resume data
 */
const parseToStructured = async (rawText) => {
  // Guard: scanned / empty PDF
  if (!rawText || rawText.trim().length < MIN_TEXT_LENGTH) {
    logger.warn('Resume text too short – likely a scanned PDF or empty document');
    return {
      name: null,
      contact: {},
      summary: null,
      skills: [],
      education: [],
      experience: [],
      projects: [],
      certifications: [],
      languages: [],
      _parseWarning: 'Text content was too short. This may be a scanned PDF.',
    };
  }

  const prompt = prompts.parseResume(rawText);

  try {
    const result = await aiService.callWithRetry(prompt, 'PARSE_RESUME');
    return result;
  } catch (err) {
    logger.error(`AI parsing failed, using fallback: ${err.message}`);
    // Return a minimal structure so the upload still succeeds
    return {
      name: null,
      contact: {},
      summary: rawText.substring(0, 500),
      skills: [],
      education: [],
      experience: [],
      projects: [],
      certifications: [],
      languages: [],
      _parseWarning: 'AI parsing failed. Please review the extracted data.',
    };
  }
};

// ─── Main Export ──────────────────────────────────────────────────────────────

/**
 * Full pipeline: extract text → AI structure → return both.
 * @param {string} filePath - Path to the uploaded file
 * @param {string} fileType - 'pdf' | 'docx'
 * @returns {Promise<{ rawText: string, parsed: object, parseStatus: string }>}
 */
const parseResume = async (filePath, fileType) => {
  logger.info(`Parsing resume: ${path.basename(filePath)} [${fileType}]`);

  let rawText = '';
  let parsed = {};
  let parseStatus = 'pending';

  try {
    rawText = await extractRawText(filePath, fileType);

    if (!rawText || rawText.trim().length < MIN_TEXT_LENGTH) {
      parseStatus = 'empty';
      parsed = await parseToStructured(rawText);
    } else {
      parsed = await parseToStructured(rawText);
      parseStatus = 'success';
    }
  } catch (err) {
    parseStatus = 'failed';
    logger.error(`Resume parse pipeline failed: ${err.message}`);
    // Re-throw only AppErrors; wrap others
    if (err.isOperational) { throw err; }
    throw new AppError('Resume processing failed. Please try a different file.', 422);
  }

  return { rawText, parsed, parseStatus };
};

module.exports = { parseResume, extractRawText, parseToStructured };
