/**
 * client/src/store/themeStore.js
 * Zustand store for dark/light theme toggle.
 * Persists to localStorage and updates the HTML class.
 */
import { create } from 'zustand';

const getInitialTheme = () => {
  const stored = localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark') return stored;
  // Default to dark
  return 'dark';
};

const applyTheme = (theme) => {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  localStorage.setItem('theme', theme);
};

const useThemeStore = create((set) => {
  // Apply the initial theme on store creation
  const initial = getInitialTheme();
  applyTheme(initial);

  return {
    theme: initial,
    isDark: initial === 'dark',

    toggleTheme: () =>
      set((state) => {
        const next = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        return { theme: next, isDark: next === 'dark' };
      }),

    setTheme: (theme) => {
      applyTheme(theme);
      set({ theme, isDark: theme === 'dark' });
    },
  };
});

export default useThemeStore;
