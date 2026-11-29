/**
 * client/src/components/ui/ScoreBar.jsx
 * Horizontal progress bar showing a section score with label.
 */
import { cn, getScoreInfo } from '@/lib/utils';
import useThemeStore from '@/store/themeStore';

export default function ScoreBar({ label, score = 0, maxScore = 100, className }) {
  const { isDark } = useThemeStore();
  const pct = Math.min(100, Math.round((score / maxScore) * 100));
  const { color } = getScoreInfo(pct);

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between">
        <span className={cn('text-xs font-medium', isDark ? 'text-slate-300' : 'text-slate-600')}>
          {label}
        </span>
        <span className="text-xs font-bold" style={{ color }}>
          {score}/{maxScore}
        </span>
      </div>
      <div className={cn('h-2 rounded-full overflow-hidden', isDark ? 'bg-slate-700' : 'bg-slate-200')}>
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{
            width: `${pct}%`,
            backgroundColor: color,
            boxShadow: `0 0 8px ${color}40`,
          }}
        />
      </div>
    </div>
  );
}
