/**
 * client/src/components/ui/Loader.jsx
 * Full-page and inline loading spinners + skeleton variants.
 */
import { cn } from '@/lib/utils';
import useThemeStore from '@/store/themeStore';

/**
 * Animated spinning loader.
 */
export function Spinner({ size = 24, className }) {
  return (
    <svg
      className={cn('animate-spin', className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

/**
 * Full-page centered loader with brand gradient spinner.
 */
export function PageLoader({ text = 'Loading...' }) {
  const { isDark } = useThemeStore();

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-4 border-brand-500/20 border-t-brand-500 animate-spin" />
        <div className="absolute inset-0 w-12 h-12 rounded-full border-4 border-transparent border-b-accent-500/50 animate-spin-slow" />
      </div>
      <p className={cn('text-sm font-medium animate-pulse', isDark ? 'text-slate-400' : 'text-slate-500')}>
        {text}
      </p>
    </div>
  );
}

/**
 * Skeleton loading placeholder.
 */
export function Skeleton({ className, ...props }) {
  return <div className={cn('skeleton', className)} {...props} />;
}

/**
 * Card skeleton for list views.
 */
export function CardSkeleton() {
  return (
    <div className="glass-card p-5 space-y-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-14 rounded-full" />
      </div>
    </div>
  );
}

/**
 * Inline button loader.
 */
export function ButtonLoader({ text = 'Processing' }) {
  return (
    <span className="flex items-center gap-2">
      <Spinner size={16} />
      {text}…
    </span>
  );
}
