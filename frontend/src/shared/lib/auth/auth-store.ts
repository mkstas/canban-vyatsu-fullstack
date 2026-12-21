import { create } from 'zustand';
import type { User } from '../../types';
import { getCurrentUser, login as apiLogin, logout as apiLogout, register as apiRegister } from '../api';

type AuthState = {
  user: User | null;
  isLoading: boolean;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>(set => {
  let initialized = false;

  return {
    user: null,
    isLoading: true,
    initialize: async () => {
      if (initialized) return;
      initialized = true;
      const user = await getCurrentUser();
      set({ user, isLoading: false });
    },
    login: async (email, password) => {
      const user = await apiLogin(email, password);
      set({ user });
      return user;
    },
    register: async (name, email, password) => {
      const user = await apiRegister(name, email, password);
      set({ user });
      return user;
    },
    logout: async () => {
      await apiLogout();
      set({ user: null });
    },
  };
});
