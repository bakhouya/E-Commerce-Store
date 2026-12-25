

import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';

export const usePermission = (permission: string): boolean => {
    const user = useAppStore((s) => s.user);
    return useMemo(() => {
        if (!user) return false;
        if (user.is_superuser) return true;
        return user.permissions?.includes(permission) ?? false;
    }, [user, permission]);
};

export const usePermissions = ( permissions: string[], mode: 'any' | 'all' = 'all'): boolean => {
    const user = useAppStore((s) => s.user);
    return useMemo(() => {
        if (!user) return false;
        if (user.is_superuser) return true;
        const userPerms = user.permissions ?? [];
        return mode === 'all'
        ? permissions.every((p) => userPerms.includes(p))
        : permissions.some((p) => userPerms.includes(p));
    }, [user, permissions, mode]);
};

export const useCan = () => {
    const user = useAppStore((s) => s.user);

    return useMemo(() => {
        return (permission?: string): boolean => {
        if (!permission) return true;
        if (!user) return false;
        if (user.is_superuser) return true;
        return user.permissions?.includes(permission) ?? false;
        };
    }, [user]);

};