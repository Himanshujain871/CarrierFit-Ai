/**
 * client/src/store/authStore.js
 * Zustand store for authentication state.
 * Handles login, register, logout, and profile updates.
 * Persists token + user to localStorage.
 */
import { create } from 'zustand';
import api from '@/lib/axios';

const useAuthStore = create((set, get) => ({
  // ─── State ──────────────────────────────────────────────────────────────────
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,
  error: null,

  // ─── Actions ────────────────────────────────────────────────────────────────

  /**
   * Register a new user.
   */
  register: async ({ name, email, password }) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      const { token, data: resData } = data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(resData.user));

      set({
        user: resData.user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return { success: true };
    } catch (err) {
      set({ isLoading: false, error: err.message });
      return { success: false, message: err.message };
    }
  },

  /**
   * Login with email and password.
   */
  login: async ({ email, password }) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      const { token, data: resData } = data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(resData.user));

      set({
        user: resData.user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return { success: true };
    } catch (err) {
      set({ isLoading: false, error: err.message });
      return { success: false, message: err.message };
    }
  },

  /**
   * Logout (clear local state).
   */
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore logout API errors
    }

    localStorage.removeItem('token');
    localStorage.removeItem('user');

    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
  },

  /**
   * Fetch current user profile from server (validates token).
   */
  fetchMe: async () => {
    const token = get().token;
    if (!token) return;

    set({ isLoading: true });
    try {
      const { data } = await api.get('/auth/me');
      const user = data.data.user;

      localStorage.setItem('user', JSON.stringify(user));
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      // Token is invalid → logout
      get().logout();
      set({ isLoading: false });
    }
  },

  /**
   * Update user profile.
   */
  updateProfile: async (updates) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.patch('/auth/profile', updates);
      const user = data.data.user;

      localStorage.setItem('user', JSON.stringify(user));
      set({ user, isLoading: false });

      return { success: true };
    } catch (err) {
      set({ isLoading: false, error: err.message });
      return { success: false, message: err.message };
    }
  },

  /**
   * Clear error state.
   */
  clearError: () => set({ error: null }),
}));

export default useAuthStore;
