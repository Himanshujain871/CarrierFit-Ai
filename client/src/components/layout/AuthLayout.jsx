/**
 * client/src/components/layout/AuthLayout.jsx
 * Layout for public auth pages (Login, Register).
 * Centered card with gradient background. No sidebar.
 */
import { Outlet, Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import useThemeStore from '@/store/themeStore';
import { cn } from '@/lib/utils';

export default function AuthLayout() {
  const { isDark } = useThemeStore();

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col items-center justify-center px-4 py-12',
        isDark
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-brand-950/30'
          : 'bg-gradient-to-br from-slate-50 via-white to-brand-50'
      )}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand-500/10 blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-accent-500/10 blur-3xl animate-float" style={{ animationDelay: '3s' }} />
      </div>

      {/* Logo */}
      <Link to="/" className="flex items-center gap-3 mb-8 relative z-10">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shadow-lg shadow-brand-500/30">
          <Sparkles size={22} className="text-white" />
        </div>
        <span className="text-2xl font-bold tracking-tight">
          <span className="gradient-text">CareerFit</span>{' '}
          <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>AI</span>
        </span>
      </Link>

      {/* Auth card */}
      <div
        className={cn(
          'w-full max-w-md rounded-2xl border p-8 shadow-2xl relative z-10',
          isDark
            ? 'bg-slate-800/80 border-slate-700/50 backdrop-blur-xl shadow-brand-500/5'
            : 'bg-white border-slate-200 shadow-slate-200/50'
        )}
      >
        <Outlet />
      </div>
    </div>
  );
}
