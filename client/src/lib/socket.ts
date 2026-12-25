




import { io, type Socket } from 'socket.io-client';
import { useAppStore } from '@/store/useAppStore';
import { logger } from '@/lib/logger';

let socket: Socket | null = null;
export const connectSocket = () => {
    if (socket?.connected) return socket;

    const token = useAppStore.getState().accessToken;

    socket = io(import.meta.env.VITE_WS_URL || 'http://localhost:5000', {
        transports: ['websocket'],
        auth: { token },
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
    });

    socket.on('connect', () => {
        logger.log('Socket connected:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
        logger.log('Socket disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
        logger.error('Socket error:', err.message); 
    });

    return socket;
};

export const getSocket = () => socket;
export const disconnectSocket = () => {
    socket?.disconnect();
    socket = null;
};


