

import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAppStore } from '@/store/useAppStore';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    timeout: 15000,
    headers: {'Content-Type': 'application/json'},
});


api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = useAppStore.getState().accessToken;
      if (token) { config.headers.Authorization = `Bearer ${token}`;}
      return config;
    },
    (error) => Promise.reject(error)
);


let isRefreshing = false;
let failedQueue: Array<{resolve: (token: string) => void; reject: (err: unknown) => void;}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
    failedQueue.forEach((p) => {if (error) p.reject(error); else p.resolve(token!);});
    failedQueue = [];
};

api.interceptors.response.use((response) => response, async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean; };
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {failedQueue.push({ resolve, reject });}).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = useAppStore.getState().refreshToken;

    if (!refreshToken) {
      useAppStore.getState().reset();
      isRefreshing = false;
      return Promise.reject(error);
    }

    try {
      const { data } = await axios.post(`${import.meta.env.VITE_API_URL || '/api'}/auth/refresh`, { refresh: refreshToken });

      const newAccess = data.access;
      useAppStore.getState().setTokens({access: newAccess, refresh: refreshToken });
      processQueue(null, newAccess);
      originalRequest.headers.Authorization = `Bearer ${newAccess}`;
      return api(originalRequest);

    } catch (refreshError) {
      processQueue(refreshError, null);
      useAppStore.getState().reset();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;