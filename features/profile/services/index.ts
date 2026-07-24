import apiClient from '@/lib/axios';
import type { UserResponse } from '@/features/users/types';
import type { ProfileUpdateRequest, ChangePasswordRequest } from '@/features/profile/types';

export const profileService = {
  /** GET /api/v1/users/me — perfil del usuario autenticado (identidad resuelta por JWT) */
  getMe: async (): Promise<UserResponse> => {
    const response = await apiClient.get<UserResponse>('/api/v1/users/me');
    return response.data;
  },

  /** PUT /api/v1/users/me — actualiza name, lastName y phone */
  updateMe: async (data: ProfileUpdateRequest): Promise<UserResponse> => {
    const response = await apiClient.put<UserResponse>('/api/v1/users/me', data);
    return response.data;
  },

  /** PUT /api/v1/users/me/password — cambia la contrasena del usuario autenticado. Devuelve 204. */
  changePassword: async (data: ChangePasswordRequest): Promise<void> => {
    await apiClient.put('/api/v1/users/me/password', {
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
    });
  },
};
