

import api from '@/api/axios';
import type { ApiResponse } from '@/types/api';
import type { Category, CategoriesResponse, CategoryFilters } from '@/types/category';

export const categoryService = {

    list: (params?: CategoryFilters) => api.get<ApiResponse<CategoriesResponse>>('/categories', { params }),
    active: () => api.get<ApiResponse<Category[]>>('/categories/active'),
    options: () => api.get<ApiResponse<{ _id: string; title: string }[]>>('/categories/options'),
    byId: (id: string) => api.get<ApiResponse<Category>>(`/categories/${id}`),
    create: (formData: FormData) => api.post<ApiResponse<Category>>('/categories', formData, {headers: { 'Content-Type': undefined } }),
    update: (id: string, formData: FormData) => api.put<ApiResponse<Category>>(`/categories/${id}`, formData, {headers: { 'Content-Type': undefined } }),
    remove: (id: string) => api.delete<ApiResponse<null>>(`/categories/${id}`),

};