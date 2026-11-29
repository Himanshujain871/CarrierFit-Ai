/**
 * client/src/components/ui/QuestionCard.jsx
 * Displays a single interview question with category badge,
 * difficulty indicator, hint, and sample answer toggle.
 */
import { useState } from 'react';
import { cn, getDifficultyColor, titleCase } from '@/lib/utils';
import useThemeStore from '@/store/themeStore';
import {
  ChevronDown,
  ChevronUp,
  Lightbulb,
  MessageSquare,
} from 'lucide-react';

export default function QuestionCard({ question, index, onPractice }) {
  const { isDark } = useThemeStore();
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const q = question;
  const difficultyStyles = getDifficultyColor(q.difficulty);

  return (
    <div
      className={cn(
        'glass-card p-5 transition-all duration-300',
        'hover:shadow-lg',
        isDark ? 'hover:shadow-brand-500/5' : 'hover:shadow-brand-500/10'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span
            className={cn(
              'text-xs font-bold px-2 py-0.5 rounded-md',
              isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
            )}
          >
            Q{index + 1}
          </span>
          <span
            className={cn(
              'text-xs font-medium px-2.5 py-0.5 rounded-full border',
              isDark ? 'bg-brand-500/15 text-brand-400 border-brand-500/30'
                : 'bg-brand-50 text-brand-700 border-brand-200'
            )}
          >
            {titleCase(q.category?.replace('-', ' '))}
          </span>
          <span className={cn('text-xs font-medium px-2.5 py-0.5 rounded-full border', difficultyStyles)}>
            {titleCase(q.difficulty)}
          </span>
        </div>
      </div>

      {/* Question text */}
      <p className={cn('text-sm font-medium leading-relaxed mb-4', isDark ? 'text-slate-200' : 'text-slate-800')}>
        {q.question}
      </p>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        {q.hint && (
          <button
            onClick={() => setShowHint(!showHint)}
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors',
              isDark
                ? 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
            )}
          >
            <Lightbulb size={14} />
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </button>
        )}

        {q.sampleAnswer && (
          <button
            onClick={() => setShowAnswer(!showAnswer)}
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors',
              isDark
                ? 'bg-brand-500/10 text-brand-400 hover:bg-brand-500/20'
                : 'bg-brand-50 text-brand-600 hover:bg-brand-100'
            )}
          >
            {showAnswer ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {showAnswer ? 'Hide Answer' : 'Sample Answer'}
          </button>
        )}

        {onPractice && (
          <button
            onClick={() => onPractice(q)}
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors',
              isDark
                ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
            )}
          >
            <MessageSquare size={14} />
            Practice
          </button>
        )}
      </div>

      {/* Expandable hint */}
      {showHint && q.hint && (
        <div
          className={cn(
            'mt-3 p-3 rounded-lg text-xs leading-relaxed animate-slide-down',
            isDark ? 'bg-amber-500/5 text-amber-300 border border-amber-500/20'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          )}
        >
          <span className="font-semibold">💡 Hint: </span>
          {q.hint}
        </div>
      )}

      {/* Expandable sample answer */}
      {showAnswer && q.sampleAnswer && (
        <div
          className={cn(
            'mt-3 p-3 rounded-lg text-xs leading-relaxed animate-slide-down',
            isDark ? 'bg-brand-500/5 text-slate-300 border border-brand-500/20'
              : 'bg-brand-50 text-slate-700 border border-brand-200'
          )}
        >
          <span className="font-semibold">📝 Sample Answer: </span>
          {q.sampleAnswer}
        </div>
      )}
    </div>
  );
}
