/**
 * client/src/components/layout/Navbar.jsx
 * Top navigation bar with brand logo, theme toggle, and user menu.
 */
import { Link, useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  LogOut,
  User,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import useAuthStore from '@/store/authStore';
import useThemeStore from '@/store/themeStore';
import { cn } from '@/lib/utils';
import { useState, useRef, useEffect } from 'react';

export default function Navbar({ onToggleSidebar, sidebarOpen }) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { isDark, toggleTheme } = useThemeStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-4 lg:px-6',
        'border-b backdrop-blur-xl transition-colors duration-300',
        isDark
          ? 'bg-slate-900/80 border-slate-700/50'
          : 'bg-white/80 border-slate-200'
      )}
    >
      {/* Left: hamburger + logo */}
      <div className="flex items-center gap-3">
        {isAuthenticated && (
          <button
            onClick={onToggleSidebar}
            className={cn(
              'lg:hidden p-2 rounded-lg transition-colors',
              isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'
            )}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        )}

        <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight hidden sm:block">
            <span className="gradient-text">CareerFit</span>{' '}
            <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>AI</span>
          </span>
        </Link>
      </div>

      {/* Right: theme toggle + user menu */}
      <div className="ml-auto flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className={cn(
            'p-2 rounded-lg transition-all duration-200',
            isDark
              ? 'text-slate-400 hover:text-yellow-400 hover:bg-slate-700'
              : 'text-slate-500 hover:text-amber-500 hover:bg-slate-100'
          )}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {isAuthenticated ? (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={cn(
                'flex items-center gap-2 p-1.5 pl-3 rounded-full transition-all',
                isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'
              )}
            >
              <span className="text-sm font-medium hidden sm:block">
                {user?.name?.split(' ')[0] || 'User'}
              </span>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-xs font-bold">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            </button>

            {/* Dropdown */}
            {menuOpen && (
              <div
                className={cn(
                  'absolute right-0 mt-2 w-52 rounded-xl shadow-2xl border overflow-hidden',
                  'animate-slide-down',
                  isDark
                    ? 'bg-slate-800 border-slate-700'
                    : 'bg-white border-slate-200'
                )}
              >
                <div className={cn('px-4 py-3 border-b', isDark ? 'border-slate-700' : 'border-slate-100')}>
                  <p className="text-sm font-semibold">{user?.name}</p>
                  <p className={cn('text-xs truncate', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    {user?.email}
                  </p>
                </div>
                <div className="py-1">
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-50'
                    )}
                  >
                    <User size={16} />
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 transition-colors',
                      isDark ? 'hover:bg-slate-700' : 'hover:bg-red-50'
                    )}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-ghost text-sm">
              Login
            </Link>
            <Link to="/register" className="btn-primary text-sm">
              Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
