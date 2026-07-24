import apiClient from '@/lib/axios';
import type { PageResponse, PageableParams } from '@/types/api.types';
import type { BarberResponse, BarberRequest } from '@/features/barbers/types';

/** Convierte "HH:mm" del input HTML a "HH:mm:ss" que espera LocalTime de Spring */
export function toApiTime(hhmm: string): string {
  return hhmm.length === 5 ? `${hhmm}:00` : hhmm;
}

/** Convierte "HH:mm:ss" de la API a "HH:mm" para mostrar o pre-llenar inputs */
export function toDisplayTime(hhmmss: string): string {
  return hhmmss.substring(0, 5);
}

export const barberService = {
  /** GET /api/v1/barbers -- ADMIN, BARBER, CLIENT (solo activos) */
  getAll: async (params: PageableParams = {}): Promise<PageResponse<BarberResponse>> => {
    const response = await apiClient.get<PageResponse<BarberResponse>>('/api/v1/barbers', {
      params,
    });
    return response.data;
  },

  /** GET /api/v1/barbers/{id} -- ADMIN, BARBER, CLIENT */
  getById: async (id: number): Promise<BarberResponse> => {
    const response = await apiClient.get<BarberResponse>(`/api/v1/barbers/${id}`);
    return response.data;
  },

  /**
   * POST /api/v1/barbers -- solo ADMIN (201 Created)
   * El backend valida: userId debe ser un usuario activo con rol BARBER,
   * no puede ya existir como barbero, y workStartTime < workEndTime.
   */
  create: async (data: BarberRequest): Promise<BarberResponse> => {
    const response = await apiClient.post<BarberResponse>('/api/v1/barbers', data);
    return response.data;
  },

  /**
   * PUT /api/v1/barbers/{id} -- solo ADMIN (200 OK)
   * El service actualiza: specialities, workStartTime, workEndTime.
   * userId es @NotNull en el DTO pero el service lo ignora en update.
   */
  update: async (id: number, data: BarberRequest): Promise<BarberResponse> => {
    const response = await apiClient.put<BarberResponse>(`/api/v1/barbers/${id}`, data);
    return response.data;
  },

  /**
   * DELETE /api/v1/barbers/{id} -- solo ADMIN (204 No Content)
   * Soft delete: entity.setActive(false). No existe endpoint de reactivacion.
   */
  deactivate: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/v1/barbers/${id}`);
  },
};
