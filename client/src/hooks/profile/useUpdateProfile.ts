


import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/api/auth.service';
import { useAppStore } from '@/store/useAppStore';
import type {UpdateProfileFormData, UpdatePasswordFormData } from '@/schemas/profile.schema';
import type { User } from '@/types/user';

export const PROFILE_QUERY_KEY = ['profile'] as const;


export const useUpdateProfile = () => {
  const qc = useQueryClient();
  const setUser = useAppStore((s) => s.setUser);

  return useMutation({
    mutationFn: (data: UpdateProfileFormData) =>
      authService.updateProfile(data as Partial<User>),

    onSuccess: (res) => {
      const updated = (res as any).data?.data?.user ?? (res as any).data?.user;
      if (updated) {
        setUser(updated);
        qc.setQueryData(PROFILE_QUERY_KEY, updated);
      }
      qc.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
};

export const useChangePassword = () => {
  return useMutation({
    mutationFn: (data: UpdatePasswordFormData) =>
      authService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      }),
  });
};