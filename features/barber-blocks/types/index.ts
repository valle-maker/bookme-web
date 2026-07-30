export interface BarberBlockRequest {
  startDateTime: string; // ISO LocalDateTime e.g. "2024-01-15T14:00:00"
  endDateTime: string;
  reason?: string;
}

export interface BarberBlockResponse {
  id: number;
  barberId: number;
  startDateTime: string;
  endDateTime: string;
  reason: string | null;
  createdAt: string;
}

export interface OccupiedSlot {
  startDateTime: string;
  endDateTime: string;
  type: 'APPOINTMENT' | 'BLOCK';
  label: string;
}

export interface BarberAvailabilityResponse {
  barberId: number;
  barberName: string;
  workStartTime: string; // "HH:mm:ss"
  workEndTime: string;
  occupiedSlots: OccupiedSlot[];
}
