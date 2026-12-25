import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types/user';

interface AppState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isBootstrapping: boolean;

  setTokens: (t: { access: string; refresh: string }) => void;
  setUser: (user: User | null) => void;
  setAuth: (data: { user: User; access: string; refresh: string }) => void;
  reset: () => void;
  setHydrated: (v: boolean) => void;
  setBootstrapping: (v: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isHydrated: false,
      isBootstrapping: false,

      setTokens: ({ access, refresh }) =>
        set({ accessToken: access, refreshToken: refresh }),

      setUser: (user) => set({ user, isAuthenticated: !!user }),

      setAuth: ({ user, access, refresh }) =>
        set({
          user,
          accessToken: access,
          refreshToken: refresh,
          isAuthenticated: true,
        }),

      reset: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),

      setHydrated: (v) => set({ isHydrated: v }),
      setBootstrapping: (v) => set({ isBootstrapping: v }),
    }),
    {
      name: 'app-store',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);