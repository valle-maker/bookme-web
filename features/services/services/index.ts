import apiClient from '@/lib/axios';
import type { PageResponse, PageableParams } from '@/types/api.types';
import type { ServiceResponse, ServiceRequest } from '@/features/services/types';

export const serviceService = {
  /** GET /api/v1/services -- ADMIN, BARBER, CLIENT (solo activos) */
  getAll: async (params: PageableParams = {}): Promise<PageResponse<ServiceResponse>> => {
    const response = await apiClient.get<PageResponse<ServiceResponse>>('/api/v1/services', { params });
    return response.data;
  },

  /** GET /api/v1/services/{id} -- ADMIN, BARBER, CLIENT */
  getById: async (id: number): Promise<ServiceResponse> => {
    const response = await apiClient.get<ServiceResponse>(`/api/v1/services/${id}`);
    return response.data;
  },

  /** POST /api/v1/services -- solo ADMIN (201 Created) */
  create: async (data: ServiceRequest): Promise<ServiceResponse> => {
    const response = await apiClient.post<ServiceResponse>('/api/v1/services', data);
    return response.data;
  },

  /**
   * PUT /api/v1/services/{id} -- solo ADMIN (200 OK)
   * Actualiza: name, description, durationMinutes, price.
   * El backend rechaza si el servicio esta inactivo (400).
   */
  update: async (id: number, data: ServiceRequest): Promise<ServiceResponse> => {
    const response = await apiClient.put<ServiceResponse>(`/api/v1/services/${id}`, data);
    return response.data;
  },

  /**
   * DELETE /api/v1/services/{id} -- solo ADMIN (204 No Content)
   * Soft delete: entity.setActive(false).
   * No existe endpoint de reactivacion.
   */
  deactivate: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/v1/services/${id}`);
  },
};
