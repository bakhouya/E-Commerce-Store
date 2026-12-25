

import api from '@/api/axios';
import type { ApiResponse } from '@/types/api';
import type { Settings } from '@/types/settings';

export const settingsService = {

    getSettings: () => api.get<ApiResponse<Settings>>('/settings'),
    // updateSettings: (data: Partial<Settings>) => api.put<ApiResponse<Settings>>('/settings', data),

    // updateSettings: (data: Partial<Settings> | FormData) => {
    //   const isForm = data instanceof FormData;
    //   return api.put<ApiResponse<{ settings: Settings }>>('/settings', data, isForm
    //       ? { headers: { 'Content-Type': 'multipart/form-data' } }
    //       : undefined
    //   );
    // },

    // updateSettings: (data: Partial<Settings> | FormData, onProgress?: (percent: number) => void) => {
    //   return api.put<ApiResponse<{ settings: Settings }>>('/settings', data, {
    //     ...(onProgress && {
    //       onUploadProgress: (e) => {
    //         if (e.total) onProgress((e.loaded / e.total) * 100);
    //       },
    //     }),
    //   });
    // },
    updateSettings: (data: Partial<Settings> | FormData, onProgress?: (percent: number) => void) => {
      const isForm = data instanceof FormData;

      return api.put<ApiResponse<{ settings: Settings }>>('/settings', data, {...(isForm && { headers: { 'Content-Type': undefined }}), ...(onProgress && {
          onUploadProgress: (e) => {
            if (e.total) onProgress((e.loaded / e.total) * 100);
          },
        }),
      });
    },

};