/**
 * client/src/lib/utils.js
 * Shared utility functions.
 */
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind classes safely with clsx + twMerge.
 * @param  {...any} inputs
 * @returns {string}
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Get score label and colour class based on numeric score.
 * @param {number} score 0–100
 */
export function getScoreInfo(score) {
  if (score >= 80) return { label: 'Excellent', colorClass: 'score-excellent', color: '#34d399' };
  if (score >= 60) return { label: 'Good', colorClass: 'score-good', color: '#4ade80' };
  if (score >= 40) return { label: 'Average', colorClass: 'score-average', color: '#fbbf24' };
  return { label: 'Needs Work', colorClass: 'score-poor', color: '#f87171' };
}

/**
 * Format a date string to a readable format.
 * @param {string} dateStr
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format file size from bytes to human-readable.
 * @param {number} bytes
 */
export function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let size = bytes;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/**
 * Truncate text with ellipsis.
 * @param {string} text
 * @param {number} maxLen
 */
export function truncate(text, maxLen = 100) {
  if (!text) return '';
  return text.length > maxLen ? text.substring(0, maxLen) + '…' : text;
}

/**
 * Capitalize first letter of each word.
 * @param {string} str
 */
export function titleCase(str) {
  if (!str) return '';
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Difficulty badge color.
 * @param {'easy'|'medium'|'hard'} difficulty
 */
export function getDifficultyColor(difficulty) {
  const colors = {
    easy: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    hard: 'bg-red-500/20 text-red-400 border-red-500/30',
  };
  return colors[difficulty] || colors.medium;
}

/**
 * Priority badge color.
 * @param {'high'|'medium'|'low'} priority
 */
export function getPriorityColor(priority) {
  const colors = {
    high: 'bg-red-500/20 text-red-400 border-red-500/30',
    medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    low: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  };
  return colors[(priority || '').toLowerCase()] || colors.low;
}
