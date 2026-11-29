/**
 * client/src/components/ui/ScoreCircle.jsx
 * Animated circular score indicator with SVG.
 */
import { useEffect, useState } from 'react';
import { cn, getScoreInfo } from '@/lib/utils';
import useThemeStore from '@/store/themeStore';

export default function ScoreCircle({
  score = 0,
  size = 140,
  strokeWidth = 10,
  label = 'ATS Score',
  className,
}) {
  const { isDark } = useThemeStore();
  const [displayScore, setDisplayScore] = useState(0);
  const { label: scoreLabel, color } = getScoreInfo(score);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayScore / 100) * circumference;

  // Animate score counting
  useEffect(() => {
    let start = 0;
    const duration = 1200;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * score);
      setDisplayScore(current);
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [score]);

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={isDark ? '#334155' : '#e2e8f0'}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Score ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
            style={{
              filter: `drop-shadow(0 0 6px ${color}40)`,
            }}
          />
        </svg>

        {/* Score text in center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color }}>
            {displayScore}
          </span>
          <span className={cn('text-xs font-medium', isDark ? 'text-slate-400' : 'text-slate-500')}>
            / 100
          </span>
        </div>
      </div>

      <div className="text-center">
        <p className={cn('text-sm font-semibold', isDark ? 'text-slate-300' : 'text-slate-700')}>
          {label}
        </p>
        <p className="text-xs font-medium" style={{ color }}>
          {scoreLabel}
        </p>
      </div>
    </div>
  );
}
