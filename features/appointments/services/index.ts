import apiClient from '@/lib/axios';
import type { PageResponse, PageableParams } from '@/types/api.types';
import type {
  AppointmentResponse,
  AppointmentRequest,
  WalkInRequest,
  AppointmentsByBarberParams,
} from '@/features/appointments/types';

export const appointmentService = {
  /** GET /api/v1/appointments/{id} — ADMIN, BARBER, CLIENT */
  getById: async (id: number): Promise<AppointmentResponse> => {
    const response = await apiClient.get<AppointmentResponse>(`/api/v1/appointments/${id}`);
    return response.data;
  },

  /** GET /api/v1/appointments — ADMIN, listado global paginado */
  getAll: async (params: PageableParams): Promise<PageResponse<AppointmentResponse>> => {
    const response = await apiClient.get<PageResponse<AppointmentResponse>>(
      '/api/v1/appointments',
      { params },
    );
    return response.data;
  },

  /** GET /api/v1/appointments/my — CLIENT, sus propias citas */
  getMy: async (params: PageableParams): Promise<PageResponse<AppointmentResponse>> => {
    const response = await apiClient.get<PageResponse<AppointmentResponse>>(
      '/api/v1/appointments/my',
      { params },
    );
    return response.data;
  },

  /** GET /api/v1/appointments/my-schedule — BARBER, su propia agenda */
  getMySchedule: async (params: PageableParams): Promise<PageResponse<AppointmentResponse>> => {
    const response = await apiClient.get<PageResponse<AppointmentResponse>>(
      '/api/v1/appointments/my-schedule',
      { params },
    );
    return response.data;
  },

  /** GET /api/v1/appointments/barber/{barberId}?start=...&end=... — ADMIN, BARBER */
  findByBarberAndDateRange: async (
    params: AppointmentsByBarberParams,
  ): Promise<PageResponse<AppointmentResponse>> => {
    const { barberId, start, end, page, size } = params;
    const response = await apiClient.get<PageResponse<AppointmentResponse>>(
      `/api/v1/appointments/barber/${barberId}`,
      { params: { start, end, page: page ?? 0, size: size ?? 10 } },
    );
    return response.data;
  },

  /** POST /api/v1/appointments — ADMIN, CLIENT (201 Created) */
  create: async (data: AppointmentRequest): Promise<AppointmentResponse> => {
    const response = await apiClient.post<AppointmentResponse>('/api/v1/appointments', data);
    return response.data;
  },

  /** DELETE /api/v1/appointments/{id} — ADMIN, cancelacion administrativa (204) */
  cancel: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/v1/appointments/${id}`);
  },

  /** DELETE /api/v1/appointments/{id}/cancel — CLIENT, cancela su propia cita (204) */
  cancelMy: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/v1/appointments/${id}/cancel`);
  },

  /**
   * POST /api/v1/appointments/my — CLIENT, crea su propia cita (201).
   * clientId:0 como valor centinela — el backend lo ignora y resuelve desde JWT.
   */
  createMy: async (
    data: Omit<AppointmentRequest, 'clientId'>,
  ): Promise<AppointmentResponse> => {
    const response = await apiClient.post<AppointmentResponse>(
      '/api/v1/appointments/my',
      { ...data, clientId: 0 },
    );
    return response.data;
  },

  /**
   * POST /api/v1/appointments/barber-walkin — BARBER, registra un walk-in (201).
   * barberId resuelto desde el JWT en el backend.
   */
  createWalkIn: async (data: WalkInRequest): Promise<AppointmentResponse> => {
    const response = await apiClient.post<AppointmentResponse>(
      '/api/v1/appointments/barber-walkin',
      data,
    );
    return response.data;
  },

  /** PATCH /api/v1/appointments/{id}/no-show — ADMIN, BARBER (204) */
  markNoShow: async (id: number): Promise<void> => {
    await apiClient.patch(`/api/v1/appointments/${id}/no-show`);
  },
};
