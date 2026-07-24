import apiClient from '@/lib/axios';
import type { LoginRequest, RegisterRequest, AuthResponse } from '@/features/auth/types';

export const authService = {
  /** POST /api/v1/auth/login */
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/api/v1/auth/login', data);
    return response.data;
  },

  /**
   * POST /api/v1/auth/register (201 Created)
   * El backend asigna role=CLIENT automaticamente.
   */
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/api/v1/auth/register', data);
    return response.data;
  },
};
