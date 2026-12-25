
import { useEffect } from 'react';
import { authService } from '@/api/auth.service';
import { useAppStore } from '@/store/useAppStore';

export const useBootstrapAuth = () => {
  const { isHydrated, setUser, reset, setBootstrapping } = useAppStore();

  useEffect(() => {
    if (!isHydrated) return;

    const { accessToken, refreshToken } = useAppStore.getState();
    if (!accessToken && !refreshToken) {
      setBootstrapping(false);
      return;
    }

    let cancelled = false;
    setBootstrapping(true);  

    (async () => {
      try {
        const res = await authService.me();
        if (!cancelled) setUser(res.data.data.user);
      } catch {
        if (!cancelled) reset();
      } finally {
        if (!cancelled) setBootstrapping(false);  
      }
    })();

    return () => { cancelled = true; };
  }, [isHydrated, setUser, reset, setBootstrapping]);
};