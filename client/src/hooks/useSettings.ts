import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { settingsService } from '@/api/settings.service';
import { useSettingsStore } from '@/store/useSettingsStore';
import type { Settings } from '@/types/settings';

export const SETTINGS_QUERY_KEY = ['settings'] as const;

/* ---------- GET + sync Zustand ---------- */
export const useSettings = () => {
  const setSettings = useSettingsStore((s) => s.setSettings);

  const query = useQuery({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: async () => {
      const res = await settingsService.getSettings();
      return res.data.data?.settings ?? res.data.data;
    },
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });

  useEffect(() => {
    if (query.data) setSettings(query.data);
  }, [query.data, setSettings]);

  return query;
};

/* ---------- PUT (JSON or FormData) + progress ---------- */
export const useUpdateSettings = () => {
  const qc = useQueryClient();
  const setSettings = useSettingsStore((s) => s.setSettings);

  return useMutation({
    mutationFn: ({
      data,
      onProgress,
    }: {
      data: Partial<Settings> | FormData;
      onProgress?: (percent: number) => void;
    }) => settingsService.updateSettings(data, onProgress),

    onSuccess: (res) => {
      const updated =
        (res as any).data?.data?.settings ?? (res as any).data?.settings;
      if (updated) {
        setSettings(updated);
        qc.setQueryData(SETTINGS_QUERY_KEY, updated);
      }
      qc.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
};