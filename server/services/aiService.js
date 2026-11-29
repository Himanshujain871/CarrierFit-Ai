/**
 * server/services/aiService.js
 * Provider-agnostic AI wrapper with automatic fallback.
 *
 * Supports: gemini | openai | claude
 *
 * Fallback strategy:
 *  1. Try the primary provider/model (AI_PROVIDER + its MODEL env var).
 *  2. If the primary provider supports fallback models (e.g. Gemini),
 *     try each fallback model in order.
 *  3. If all models for the primary provider fail, try the next provider
 *     in the FALLBACK_PROVIDERS list (if its API key is configured).
 *  4. If every provider fails, throw the last error.
 */
const axios = require('axios');
const logger = require('../utils/logger');
const AppError = require('../utils/AppError');

// ─── Provider Configuration ──────────────────────────────────────────────────

const PRIMARY_PROVIDER = (process.env.AI_PROVIDER || 'gemini').toLowerCase();

/**
 * Fallback Gemini models — tried in order when the primary Gemini model fails.
 * Parsed from GEMINI_FALLBACK_MODELS (comma-separated) or uses sensible defaults.
 */
const getGeminiFallbackModels = () => {
  if (process.env.GEMINI_FALLBACK_MODELS) {
    return process.env.GEMINI_FALLBACK_MODELS.split(',').map((m) => m.trim()).filter(Boolean);
  }
  // Sensible defaults — newest → lightest
  return [
    'gemini-3.1-flash-lite',
    'gemini-3-flash-preview',
    'gemini-2.5-flash',
    'gemini-2.5-pro',
  ];
};

/**
 * Build the ordered list of { provider, model } attempts.
 * Primary provider first (with its fallback models), then other providers.
 */
const buildFallbackChain = () => {
  const chain = [];

  // ── 1. Primary provider ────────────────────────────────────────────────────
  if (PRIMARY_PROVIDER === 'gemini') {
    const primary = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
    chain.push({ provider: 'gemini', model: primary });
    // Add fallback Gemini models (skip the primary — already added)
    for (const fb of getGeminiFallbackModels()) {
      if (fb !== primary) chain.push({ provider: 'gemini', model: fb });
    }
  } else if (PRIMARY_PROVIDER === 'openai') {
    chain.push({ provider: 'openai', model: process.env.OPENAI_MODEL || 'gpt-4o' });
  } else if (PRIMARY_PROVIDER === 'claude') {
    chain.push({ provider: 'claude', model: process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-20241022' });
  }

  // ── 2. Other providers as fallbacks ────────────────────────────────────────
  const allProviders = ['gemini', 'openai', 'claude'];
  for (const prov of allProviders) {
    if (prov === PRIMARY_PROVIDER) continue; // already added above
    if (!hasApiKey(prov)) continue;          // skip if no key configured

    if (prov === 'gemini') {
      const model = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
      chain.push({ provider: 'gemini', model });
      for (const fb of getGeminiFallbackModels()) {
        if (fb !== model) chain.push({ provider: 'gemini', model: fb });
      }
    } else if (prov === 'openai') {
      chain.push({ provider: 'openai', model: process.env.OPENAI_MODEL || 'gpt-4o' });
    } else if (prov === 'claude') {
      chain.push({ provider: 'claude', model: process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-20241022' });
    }
  }

  return chain;
};

/** Check if an API key is set for a provider */
const hasApiKey = (provider) => {
  switch (provider) {
  case 'gemini':  return !!process.env.GEMINI_API_KEY;
  case 'openai':  return !!process.env.OPENAI_API_KEY;
  case 'claude':  return !!process.env.CLAUDE_API_KEY;
  default:        return false;
  }
};

// ─── Provider Call Functions ─────────────────────────────────────────────────

const callOpenAI = async (prompt, taskName, model) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new AppError('OPENAI_API_KEY is not configured', 500);

  const response = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model,
      messages: [
        { role: 'system', content: prompt.system },
        { role: 'user', content: prompt.user },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 60_000,
    }
  );

  const raw = response.data.choices[0].message.content;
  const parsed = parseJSONSafely(raw, taskName);
  parsed._meta = {
    provider: 'openai',
    model,
    tokensUsed: response.data.usage?.total_tokens || 0,
  };
  return parsed;
};

const callGemini = async (prompt, taskName, model) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AppError('GEMINI_API_KEY is not configured', 500);

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await axios.post(
    url,
    {
      contents: [
        {
          parts: [
            { text: `${prompt.system}\n\n${prompt.user}` },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json',
      },
    },
    { timeout: 60_000 }
  );

  const raw = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new AppError('Gemini returned empty response', 500);

  const parsed = parseJSONSafely(raw, taskName);
  parsed._meta = { provider: 'gemini', model, tokensUsed: 0 };
  return parsed;
};

const callClaude = async (prompt, taskName, model) => {
  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey) throw new AppError('CLAUDE_API_KEY is not configured', 500);

  const response = await axios.post(
    'https://api.anthropic.com/v1/messages',
    {
      model,
      max_tokens: 4096,
      system: prompt.system,
      messages: [{ role: 'user', content: prompt.user }],
    },
    {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      timeout: 60_000,
    }
  );

  const raw = response.data.content?.[0]?.text;
  if (!raw) throw new AppError('Claude returned empty response', 500);

  const parsed = parseJSONSafely(raw, taskName);
  parsed._meta = {
    provider: 'claude',
    model,
    tokensUsed: (response.data.usage?.input_tokens || 0) + (response.data.usage?.output_tokens || 0),
  };
  return parsed;
};

/** Dispatch to the right provider function */
const callProvider = async (provider, model, prompt, taskName) => {
  switch (provider) {
  case 'openai':  return callOpenAI(prompt, taskName, model);
  case 'claude':  return callClaude(prompt, taskName, model);
  case 'gemini':
  default:        return callGemini(prompt, taskName, model);
  }
};

// ─── JSON Parser with Fence Stripping ────────────────────────────────────────

const parseJSONSafely = (raw, taskName) => {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    logger.error(`[AI] ${taskName} – JSON parse failed:\n${cleaned.substring(0, 300)}`);
    throw new AppError(`AI returned malformed JSON for ${taskName}`, 500);
  }
};

// ─── Core: callAI with automatic fallback ────────────────────────────────────

/**
 * Call the primary AI provider. If it fails, automatically try fallback
 * models/providers until one succeeds or all are exhausted.
 *
 * @param {{ system: string, user: string }} prompt
 * @param {string} taskName - For logging
 * @returns {Promise<object>} Parsed JSON response with _meta
 */
const callAI = async (prompt, taskName = 'AI_CALL') => {
  const chain = buildFallbackChain();
  let lastError;

  for (let i = 0; i < chain.length; i++) {
    const { provider, model } = chain[i];
    const label = `${provider}/${model}`;

    try {
      logger.info(`[AI] ${taskName} → trying ${label}${i > 0 ? ' (fallback)' : ''}`);
      const result = await callProvider(provider, model, prompt, taskName);
      if (i > 0) {
        logger.info(`[AI] ${taskName} ✓ succeeded with fallback ${label}`);
      }
      return result;
    } catch (err) {
      lastError = err;
      const status = err.response?.status || err.statusCode || '';
      const msg = err.response?.data?.error?.message || err.message;
      logger.warn(
        `[AI] ${taskName} ✗ ${label} failed${status ? ` (${status})` : ''}: ${msg}` +
        (i < chain.length - 1 ? ' – trying next fallback...' : ' – no more fallbacks')
      );
    }
  }

  // All providers exhausted
  logger.error(`[AI] ${taskName} – all providers/models failed`);
  throw lastError || new AppError('All AI providers failed', 500);
};

// ─── Retry Wrapper (now with built-in fallback per attempt) ──────────────────

const MAX_RETRIES = parseInt(process.env.AI_MAX_RETRIES, 10) || 2;
const RETRY_DELAY_MS = parseInt(process.env.AI_RETRY_DELAY_MS, 10) || 2000;

/**
 * Call AI with automatic retry. Each attempt already walks the full
 * fallback chain, so retries only help with transient network issues.
 *
 * @param {{ system: string, user: string }} prompt
 * @param {string} taskName
 * @param {number} retries
 * @returns {Promise<object>}
 */
const callWithRetry = async (prompt, taskName, retries = MAX_RETRIES) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await callAI(prompt, taskName);
    } catch (err) {
      const isLast = attempt === retries;
      logger.warn(
        `[AI] ${taskName} attempt ${attempt}/${retries} exhausted all fallbacks: ${err.message}` +
        (isLast ? '' : ' – retrying full chain...')
      );
      if (isLast) throw err;
      await new Promise((r) => setTimeout(r, RETRY_DELAY_MS * attempt));
    }
  }
};

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = { callAI, callWithRetry };
