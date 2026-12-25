import { create } from 'zustand';

interface BrandingDraft {
  logo: File | null;
  favicon: File | null;
  banner: File | null;
  setFile: (field: 'logo' | 'favicon' | 'banner', file: File | null) => void;
  clear: () => void;
}

export const useBrandingDraft = create<BrandingDraft>((set) => ({
  logo: null,
  favicon: null,
  banner: null,
  setFile: (field, file) => set({ [field]: file } as any),
  clear: () => set({ logo: null, favicon: null, banner: null }),
}));