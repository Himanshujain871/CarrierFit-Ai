/**
 * client/src/components/layout/Sidebar.jsx
 * Collapsible sidebar navigation for authenticated users.
 */
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Upload,
  BarChart3,
  MessageSquareMore,
  Lightbulb,
  FileText,
  History,
  User,
  X,
} from 'lucide-react';
import useThemeStore from '@/store/themeStore';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/upload', icon: Upload, label: 'Upload Resume' },
  { to: '/analysis', icon: BarChart3, label: 'ATS Analysis' },
  { to: '/interview', icon: MessageSquareMore, label: 'Interview Prep' },
  { to: '/suggestions', icon: Lightbulb, label: 'Suggestions' },
  { to: '/resume-builder', icon: FileText, label: 'Resume Builder' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Sidebar({ open, onClose }) {
  const { isDark } = useThemeStore();
  const location = useLocation();

  return (
    <>
      {/* Overlay (mobile) */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-16 left-0 bottom-0 z-40 w-64 border-r',
          'flex flex-col transition-transform duration-300 ease-out',
          isDark ? 'bg-slate-900/95 border-slate-700/50' : 'bg-white/95 border-slate-200',
          // Mobile: off-screen unless open
          open ? 'translate-x-0' : '-translate-x-full',
          // Desktop: always visible
          'lg:translate-x-0'
        )}
      >
        {/* Close button (mobile) */}
        <button
          onClick={onClose}
          className={cn(
            'lg:hidden absolute top-3 right-3 p-1.5 rounded-lg transition-colors',
            isDark ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
          )}
        >
          <X size={18} />
        </button>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
            const isActive =
              location.pathname === to ||
              (to !== '/dashboard' && location.pathname.startsWith(to));

            return (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={cn(
                  'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium',
                  'transition-all duration-200',
                  isActive
                    ? cn(
                        'bg-gradient-to-r from-brand-500/15 to-accent-500/10',
                        isDark
                          ? 'text-brand-400 border border-brand-500/20'
                          : 'text-brand-600 border border-brand-500/25'
                      )
                    : cn(
                        isDark
                          ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      )
                )}
              >
                <Icon
                  size={18}
                  className={cn(
                    'transition-transform duration-200 group-hover:scale-110',
                    isActive ? '' : 'opacity-70 group-hover:opacity-100'
                  )}
                />
                {label}

                {/* Active indicator dot */}
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-400" />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div
          className={cn(
            'px-4 py-3 border-t text-center',
            isDark ? 'border-slate-700/50' : 'border-slate-200'
          )}
        >
          <p className={cn('text-2xs', isDark ? 'text-slate-500' : 'text-slate-400')}>
            CareerFit AI v1.0
          </p>
        </div>
      </aside>
    </>
  );
}
