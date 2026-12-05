import { create } from 'zustand';
import type { LoginInput, RegisterInput, User } from '@droneverse/shared';
import { api, ApiError, tokenStorage } from '../lib/api';

const CHECK_TIMEOUT_MS = 8000;

interface AuthState {
  user: User | null;
  /** True until the stored token (if any) has been checked. */
  loading: boolean;
  init: () => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  /** Signs in as the shared demo account (only works when the API has DEMO_MODE=1). */
  startDemo: () => Promise<void>;
  logout: () => Promise<void>;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  init: async () => {
    if (!tokenStorage.get()) return set({ loading: false });
    try {
      // Give up after a few seconds so a slow API shows the login page instead of loading forever.
      const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Sign-in check timed out')), CHECK_TIMEOUT_MS),
      );
      const { user } = await Promise.race([api.me(), timeout]);
      set({ user, loading: false });
    } catch (err) {
      // Only discard the saved login when the server says it is invalid, not when it is just slow.
      if (err instanceof ApiError && err.status === 401) tokenStorage.clear();
      set({ user: null, loading: false });
    }
  },

  login: async (input) => {
    const { token, user } = await api.login(input);
    tokenStorage.set(token);
    set({ user });
  },

  register: async (input) => {
    const { token, user } = await api.register(input);
    tokenStorage.set(token);
    set({ user });
  },

  startDemo: async () => {
    const { token, user } = await api.demo();
    tokenStorage.set(token);
    set({ user });
  },

  logout: async () => {
    await api.logout().catch(() => {});
    tokenStorage.clear();
    set({ user: null });
  },

  clear: () => {
    tokenStorage.clear();
    set({ user: null });
  },
}));