

import { useEffect, useRef } from 'react';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import { useQueryClient } from '@tanstack/react-query';
import { NOTIFICATIONS_KEY } from './useNotifications';
import { useAppStore } from '@/store/useAppStore';
import type { Notification, NotificationsResponse } from '@/types/notification';
import { playNotificationSound } from '@/lib/sound';

/**
 * يستمع لأحداث WebSocket ويضيف الإشعارات الجديدة فـ React Query
 * + يشغّل صوت.
 */
export const useSocketNotifications = () => {
  const qc = useQueryClient();
  const user = useAppStore((s) => s.user);
  const accessToken = useAppStore((s) => s.accessToken);
  const socketRef = useRef<ReturnType<typeof connectSocket> | null>(null);

  useEffect(() => {
    if (!user || !accessToken) return;

    const socket = connectSocket();
    socketRef.current = socket;

    /* إشعار جديد */
    const onNew = (notification: Notification) => {
      qc.setQueryData<NotificationsResponse | undefined>(
        [...NOTIFICATIONS_KEY, { page: 1, limit: 20 }],
        (old) => {
          if (!old) return old;
          return {
            ...old,
            notifications: [notification, ...old.notifications],
          };
        }
      );

      // ✅ صوت
      playNotificationSound();

      // ✅ toast (اختياري)
      // toast.info(notification.title);
    };

    socket.on('notification:new', onNew);
    socket.on('notifications:new', onNew); // أسماء محتملة أخرى

    return () => {
      socket.off('notification:new', onNew);
      socket.off('notifications:new', onNew);
    };
  }, [user, accessToken, qc]);

  useEffect(() => {
    return () => {
      disconnectSocket();
    };
  }, []);
};