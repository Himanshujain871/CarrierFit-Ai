/**
 * client/src/components/ui/EmptyState.jsx
 * Generic empty-state placeholder with icon, title, description, and optional action.
 */
import { cn } from '@/lib/utils';
import useThemeStore from '@/store/themeStore';

export default function EmptyState({
  icon: Icon,
  title = 'Nothing here yet',
  description = '',
  action,
  actionLabel = 'Get Started',
  className,
}) {
  const { isDark } = useThemeStore();

  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-6 text-center', className)}>
      {Icon && (
        <div
          className={cn(
            'w-16 h-16 rounded-2xl flex items-center justify-center mb-4',
            isDark ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
          )}
        >
          <Icon size={28} />
        </div>
      )}
      <h3 className={cn('text-lg font-semibold', isDark ? 'text-slate-300' : 'text-slate-700')}>
        {title}
      </h3>
      {description && (
        <p className={cn('text-sm mt-1.5 max-w-md', isDark ? 'text-slate-400' : 'text-slate-500')}>
          {description}
        </p>
      )}
      {action && (
        <button onClick={action} className="btn-primary mt-6">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
