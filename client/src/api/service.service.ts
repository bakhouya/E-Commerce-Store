

import api from '@/api/axios';
import type { ApiResponse } from '@/types/api';
import type { Service, ServicesResponse, ServiceFilters } from '@/types/service';

export const serviceService = {
  /* GET /services */
  list: (params?: ServiceFilters) =>
    api.get<ApiResponse<ServicesResponse>>('/services', { params }),

  /* GET /services/active */
  active: () => api.get<ApiResponse<Service[]>>('/services/active'),

  /* GET /services/:id */
  byId: (id: string) =>
    api.get<ApiResponse<Service>>(`/services/${id}`),

  /* POST /services — FormData (image = file) */
  create: (formData: FormData) =>
    api.post<ApiResponse<Service>>('/services', formData, {
      headers: { 'Content-Type': undefined },
    }),

  /* PUT /services/:id — FormData (image = file) */
  update: (id: string, formData: FormData) =>
    api.put<ApiResponse<Service>>(`/services/${id}`, formData, {
      headers: { 'Content-Type': undefined },
    }),

  /* DELETE /services/:id */
  remove: (id: string) =>
    api.delete<ApiResponse<null>>(`/services/${id}`),
};