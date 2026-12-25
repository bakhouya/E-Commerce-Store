

import { useMutation } from '@tanstack/react-query';
import { authService } from '@/api/auth.service';
import { useAppStore } from '@/store/useAppStore';
import { connectSocket } from '@/lib/socket';
import type { LoginFormData } from '@/schemas/auth.schema';

export const useLogin = () => {
  const setAuth = useAppStore((s) => s.setAuth);
  const setTokens = useAppStore((s) => s.setTokens);

  return useMutation({
    mutationFn: (data: LoginFormData) =>
      authService.login({ username: data.username, password: data.password }),

    onSuccess: async (res) => {
      const { accessToken, refreshToken } = res.data.data;
      setTokens({ access: accessToken, refresh: refreshToken });
      const meRes = await authService.me();
      const user = meRes.data.data.user;
      setAuth({ user, access: accessToken, refresh: refreshToken });
      connectSocket();
    },
  });
};

export const useLogout = () => {
  const reset = useAppStore((s) => s.reset);
  return () => { reset(); };
};