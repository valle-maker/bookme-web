/**
 * Estados posibles de una cita.
 * Espejo del enum Status del backend.
 */
export type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

/**
 * Espejo de AppointmentResponseDTO del backend.
 *
 * appointmentDate: "YYYY-MM-DD"         (LocalDate serializado como string)
 * startTime/endTime: "HH:mm:ss"         (LocalTime serializado como string)
 * createdAt: ISO datetime string
 */
export interface AppointmentResponse {
  id: number;
  clientId: number;
  clientName: string;
  barberId: number;
  barberName: string;
  serviceId: number;
  serviceName: string;
  price: number;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes: string | null;
  createdAt: string;
}

/**
 * Espejo de AppointmentRequestDTO del backend.
 * Campos requeridos por @Valid:
 *   - clientId:         @NotNull
 *   - barberId:         @NotNull
 *   - serviceId:        @NotNull
 *   - appointmentDate:  @NotNull @FutureOrPresent (LocalDate: "YYYY-MM-DD")
 *   - startTime:        @NotNull (LocalTime: "HH:mm:ss")
 *   - notes:            @Size(max=500) opcional
 */
export interface AppointmentRequest {
  clientId: number;
  barberId: number;
  serviceId: number;
  appointmentDate: string;
  startTime: string;
  notes?: string;
}

/**
 * Espejo de WalkInRequestDTO del backend.
 * Usado por BARBER al registrar una cita presencial.
 * barberId NO se envía — el backend lo resuelve desde el JWT.
 */
export interface WalkInRequest {
  clientId: number;
  serviceId: number;
  appointmentDate: string;
  startTime: string;
  notes?: string;
}

/**
 * Parametros para GET /api/v1/appointments/barber/{barberId}
 * start y end son LocalDateTime en formato "YYYY-MM-DDTHH:mm:ss"
 */
export interface AppointmentsByBarberParams {
  barberId: number;
  start: string;
  end: string;
  page?: number;
  size?: number;
}
