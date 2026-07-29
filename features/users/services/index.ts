import apiClient from '@/lib/axios';
import type { PageResponse, PageableParams } from '@/types/api.types';
import type { UserResponse, UserRequest } from '@/features/users/types';

export const userService = {
  /** GET /api/v1/users -- solo ADMIN */
  getAll: async (params: PageableParams = {}): Promise<PageResponse<UserResponse>> => {
    const response = await apiClient.get<PageResponse<UserResponse>>('/api/v1/users', { params });
    return response.data;
  },

  /** GET /api/v1/users/{id} -- ADMIN, BARBER, CLIENT */
  getById: async (id: number): Promise<UserResponse> => {
    const response = await apiClient.get<UserResponse>(`/api/v1/users/${id}`);
    return response.data;
  },

  /** POST /api/v1/users -- solo ADMIN (201 Created) */
  create: async (data: UserRequest): Promise<UserResponse> => {
    const response = await apiClient.post<UserResponse>('/api/v1/users', data);
    return response.data;
  },

  /** PUT /api/v1/users/{id} -- solo ADMIN (200 OK) */
  update: async (id: number, data: UserRequest): Promise<UserResponse> => {
    const response = await apiClient.put<UserResponse>(`/api/v1/users/${id}`, data);
    return response.data;
  },

  /** DELETE /api/v1/users/{id} -- soft delete (204 No Content) */
  deactivate: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/v1/users/${id}`);
  },

  /** PUT /api/v1/users/{id}/activate -- reactivar usuario (204 No Content) */
  activate: async (id: number): Promise<void> => {
    await apiClient.put(`/api/v1/users/${id}/activate`);
  },
};
