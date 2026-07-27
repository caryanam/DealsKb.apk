import { create } from 'zustand';
import { authApi } from '../api/auth';
import { storage } from '../utils/storage';
import type { User, LoginPayload } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isHydrated: boolean;

  hydrate: () => Promise<void>;
  login: (data: LoginPayload) => Promise<User>;
  setAuth: (token: string, user: User) => Promise<void>;
  setUser: (user: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  isHydrated: false,

  hydrate: async () => {
    try {
      const token = await storage.getToken();
      const user = await storage.getUser();
      if (token && user) {
        set({ token, user, isAuthenticated: true, isHydrated: true });
        // Refresh user data in background
        try {
          const res = await authApi.getMe();
          const freshUser = res.data;
          await storage.setUser(freshUser);
          set({ user: freshUser });
        } catch {
          // Token might be invalid
          await storage.clearAll();
          set({ token: null, user: null, isAuthenticated: false });
        }
      } else {
        set({ isHydrated: true });
      }
    } catch {
      set({ isHydrated: true });
    }
  },

  login: async (data: LoginPayload) => {
    set({ isLoading: true });
    try {
      const res = await authApi.login(data);
      const { access_token, user } = res.data;
      await storage.setToken(access_token);
      await storage.setUser(user);
      set({
        token: access_token,
        user,
        isAuthenticated: true,
        isLoading: false,
      });
      return user;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  setAuth: async (token: string, user: User) => {
    await storage.setToken(token);
    await storage.setUser(user);
    set({ token, user, isAuthenticated: true });
  },

  setUser: (user: User) => {
    set({ user });
    storage.setUser(user);
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore API errors during logout
    }
    await storage.clearAll();
    set({
      token: null,
      user: null,
      isAuthenticated: false,
    });
  },

  refreshUser: async () => {
    try {
      const res = await authApi.getMe();
      const user = res.data;
      await storage.setUser(user);
      set({ user });
    } catch {
      // Silent fail
    }
  },
}));
