/**
 * client/src/components/ui/SkillChips.jsx
 * Displays a list of skills as chips, with matched/missing variants.
 */
import { cn } from '@/lib/utils';
import useThemeStore from '@/store/themeStore';
import { Check, X } from 'lucide-react';

/**
 * @param {object} props
 * @param {string[]} props.skills - List of skill strings
 * @param {'default'|'matched'|'missing'} props.variant
 * @param {string} props.className
 */
export default function SkillChips({ skills = [], variant = 'default', className }) {
  const { isDark } = useThemeStore();

  if (!skills.length) return null;

  const chipStyles = {
    default: isDark
      ? 'bg-slate-700/60 text-slate-300 border-slate-600/50'
      : 'bg-slate-100 text-slate-700 border-slate-200',
    matched: isDark
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200',
    missing: isDark
      ? 'bg-red-500/15 text-red-400 border-red-500/30'
      : 'bg-red-50 text-red-700 border-red-200',
  };

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {skills.map((skill, i) => (
        <span
          key={`${skill}-${i}`}
          className={cn(
            'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border',
            'transition-all duration-200 hover:scale-105',
            chipStyles[variant]
          )}
        >
          {variant === 'matched' && <Check size={12} />}
          {variant === 'missing' && <X size={12} />}
          {skill}
        </span>
      ))}
    </div>
  );
}
