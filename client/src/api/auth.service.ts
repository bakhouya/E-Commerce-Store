

import api from '@/api/axios';
import type { ApiResponse } from '@/types/auth/api';
import type { LoginResponse, MeResponse } from '@/types/auth/auth';

export const authService = {

  login: (data: { username: string; password: string }) => api.post<ApiResponse<LoginResponse>>('/auth/login', data),

  me: () => api.get<ApiResponse<MeResponse>>('/auth/profile'),
  
  logout: () => api.post('/auth/logout'),

  updateProfile: (data: Partial<User>) => api.put<ApiResponse<{ user: User }>>('/auth/profile', data),

  changePassword: (data: {current_password: string; new_password: string;}) => api.put<ApiResponse<null>>('/auth/profile/password', data),

};