

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MIN_WIDTH = 200;
const MAX_WIDTH = 420;
const DEFAULT_WIDTH = 300;

interface SidebarState {
    collapsed: boolean;
    mobileOpen: boolean;
    width: number;
    toggleCollapsed: () => void;
    setMobileOpen: (v: boolean) => void;
    toggleMobile: () => void;
    setWidth: (w: number) => void;
}
export const useSidebarStore = create<SidebarState>()(
    persist(
      (set) => ({
        collapsed: false,
        mobileOpen: false,
        width: DEFAULT_WIDTH,

        toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
        setMobileOpen: (v) => set({ mobileOpen: v }),
        toggleMobile: () => set((s) => ({ mobileOpen: !s.mobileOpen })),

        setWidth: (w) =>
          set({ width: Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, w)) }),
      }),
      {
        name: 'sidebar-store',
        partialize: (s) => ({ collapsed: s.collapsed, width: s.width }),
      }
    )
);

export const SIDEBAR_MIN_WIDTH = MIN_WIDTH;
export const SIDEBAR_MAX_WIDTH = MAX_WIDTH;