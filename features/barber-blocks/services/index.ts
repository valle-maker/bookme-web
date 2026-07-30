import apiClient from '@/lib/axios';
import type { BarberBlockRequest, BarberBlockResponse, BarberAvailabilityResponse } from '../types';

export const barberBlockService = {
  getMyBlocks: async (): Promise<BarberBlockResponse[]> => {
    const res = await apiClient.get<BarberBlockResponse[]>('/api/v1/barbers/me/blocks');
    return res.data;
  },

  createBlock: async (data: BarberBlockRequest): Promise<BarberBlockResponse> => {
    const res = await apiClient.post<BarberBlockResponse>('/api/v1/barbers/me/blocks', data);
    return res.data;
  },

  deleteBlock: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/v1/barbers/me/blocks/${id}`);
  },

  getAvailability: async (barberId: number, date: string): Promise<BarberAvailabilityResponse> => {
    const res = await apiClient.get<BarberAvailabilityResponse>(
      `/api/v1/barbers/${barberId}/availability`,
      { params: { date } },
    );
    return res.data;
  },
};
