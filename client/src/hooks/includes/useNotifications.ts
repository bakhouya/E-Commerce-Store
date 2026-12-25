import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '@/api/notification.service';
import type { Notification, NotificationsResponse } from '@/types/notification';

export const NOTIFICATIONS_KEY = ['notifications'] as const;

export const useNotifications = (params?: { page?: number; limit?: number }) => {

    const qc = useQueryClient();

    const query = useQuery({
        queryKey: [...NOTIFICATIONS_KEY, params],
        queryFn: async () => {
            const res = await notificationService.list(params);
            return res.data.data; 
        },
        staleTime: 1000 * 30,
        refetchOnWindowFocus: true,
    });
    const markAsRead = useMutation({
        mutationFn: (id: string) => notificationService.markAsRead(id),
        onSuccess: (_data, id) => {
        qc.setQueryData<NotificationsResponse | undefined>(
            [...NOTIFICATIONS_KEY, params],
            (old) => {
            if (!old) return old;
            return {
                ...old,
                notifications: old.notifications.map((n) =>
                n._id === id ? { ...n, is_read: true } : n
                ),
            };
            }
        );
        },
    });
    const markAllAsRead = useMutation({
        mutationFn: () => notificationService.markAllAsRead(),
        onSuccess: () => { qc.setQueryData<NotificationsResponse | undefined>([...NOTIFICATIONS_KEY, params], (old) => {
                if (!old) return old;
                return {...old, notifications: old.notifications.map((n) => ({ ...n, is_read: true }))};
            }
        );
        },
    });
    const remove = useMutation({
        mutationFn: (id: string) => notificationService.remove(id),
        onSuccess: (_data, id) => {
        qc.setQueryData<NotificationsResponse | undefined>(
            [...NOTIFICATIONS_KEY, params],
            (old) => {
            if (!old) return old;
            return {
                ...old,
                notifications: old.notifications.filter((n) => n._id !== id),
            };
            }
        );
        },
    });
    const prepend = (n: Notification) => {
        qc.setQueryData<NotificationsResponse | undefined>(
        [...NOTIFICATIONS_KEY, params],
        (old) => {
            if (!old) return { notifications: [n], pagination: old?.pagination ?? { total: 1, page: 1, limit: 20, totalPages: 1, hasNextPage: false, hasPrevPage: false } };
            return {
            ...old,
            notifications: [n, ...old.notifications],
            };
        }
        );
    };

    const notifications = query.data?.notifications ?? [];
    const unreadCount = notifications.filter((n) => !n.is_read).length;

    return {
        ...query,
        notifications,
        unreadCount,
        markAsRead: markAsRead.mutate,
        markAllAsRead: markAllAsRead.mutate,
        remove: remove.mutate,
        prepend,
    };

};