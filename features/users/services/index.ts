import apiClient from '@/lib/axios';
import type { PageResponse, PageableParams } from '@/types/api.types';
import type { UserResponse, UserRequest } from '@/features/users/types';

export interface UserListParams extends PageableParams {
  inactive?: boolean;
}

export const userService = {
  getAll: async (params: UserListParams = {}): Promise<PageResponse<UserResponse>> => {
    const response = await apiClient.get<PageResponse<UserResponse>>('/api/v1/users', { params });
    return response.data;
  },

  getById: async (id: number): Promise<UserResponse> => {
    const response = await apiClient.get<UserResponse>(`/api/v1/users/${id}`);
    return response.data;
  },

  create: async (data: UserRequest): Promise<UserResponse> => {
    const response = await apiClient.post<UserResponse>('/api/v1/users', data);
    return response.data;
  },

  update: async (id: number, data: UserRequest): Promise<UserResponse> => {
    const response = await apiClient.put<UserResponse>(`/api/v1/users/${id}`, data);
    return response.data;
  },

  deactivate: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/v1/users/${id}`);
  },

  activate: async (id: number): Promise<void> => {
    await apiClient.put(`/api/v1/users/${id}/activate`);
  },
};
