

export interface NotificationData {
    order_id?: string;
    tracking_code?: string;
    [key: string]: unknown;
}
export interface Notification {
    _id: string;
    type: string;
    title: string;
    message: string;
    data?: NotificationData;
    audience?: string;
    read_by: string[];
    created_by: string | null;
    createdAt: string;
    updatedAt: string;
    is_read: boolean;
}
export interface NotificationPagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}
export interface NotificationsResponse {
    notifications: Notification[];
    pagination: NotificationPagination;
}

