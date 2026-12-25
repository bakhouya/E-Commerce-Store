

import api from '@/api/axios';
import type { ApiResponse } from '@/types/api';
import type { Notification, NotificationsResponse } from '@/types/notification';

export const notificationService = {
    
    /* GET /api/v1/notifications?page=1&limit=20 */
    list: (params?: { page?: number; limit?: number }) => api.get<ApiResponse<NotificationsResponse>>('/notifications', { params }),

    /* PUT /api/v1/notifications/:id/read */
    markAsRead: (id: string) => api.put<ApiResponse<Notification>>(`/notifications/${id}/read`),

    /* PUT /api/v1/notifications/read-all */
    markAllAsRead: () => api.put<ApiResponse<null>>('/notifications/read-all'),

    /* DELETE /api/v1/notifications/:id */
    remove: (id: string) => api.delete<ApiResponse<null>>(`/notifications/${id}`),

};