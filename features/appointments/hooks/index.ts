import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentService } from '@/features/appointments/services';
import { queryKeys } from '@/constants/query-keys';
import { useAuth } from '@/hooks/useAuth';
import type {
  AppointmentRequest,
  WalkInRequest,
  AppointmentsByBarberParams,
} from '@/features/appointments/types';
import type { PageableParams } from '@/types/api.types';

/** Cita individual por ID (ADMIN, BARBER, CLIENT) */
export function useAppointment(id: number) {
  return useQuery({
    queryKey: queryKeys.appointments.detail(id),
    queryFn: () => appointmentService.getById(id),
    enabled: id > 0,
  });
}

/** Lista de citas por barbero en un rango de fechas (ADMIN, BARBER) */
export function useAppointmentsByBarber(
  params: AppointmentsByBarberParams,
  enabled: boolean,
) {
  return useQuery({
    queryKey: [
      ...queryKeys.appointments.all,
      'byBarber',
      params.barberId,
      params.start,
      params.end,
      params.page ?? 0,
    ] as const,
    queryFn: () => appointmentService.findByBarberAndDateRange(params),
    enabled,
  });
}

/** Listado global de todas las citas (ADMIN) */
export function useAllAppointments(params: PageableParams, enabled: boolean) {
  return useQuery({
    queryKey: [...queryKeys.appointments.lists(), 'all', params] as const,
    queryFn: () => appointmentService.getAll(params),
    enabled,
  });
}

/** Citas propias del cliente autenticado (CLIENT) */
export function useMyAppointments(params: PageableParams, enabled: boolean) {
  return useQuery({
    queryKey: [...queryKeys.appointments.lists(), 'my', params] as const,
    queryFn: () => appointmentService.getMy(params),
    enabled,
  });
}

/** Agenda propia del barbero autenticado (BARBER) */
export function useMySchedule(params: PageableParams, enabled: boolean) {
  return useQuery({
    queryKey: [...queryKeys.appointments.lists(), 'my-schedule', params] as const,
    queryFn: () => appointmentService.getMySchedule(params),
    enabled,
  });
}

/**
 * Hook role-aware: activa solo el query correspondiente al rol.
 * Los tres hooks siempre se montan para cumplir las Rules of Hooks.
 */
export function useRoleAppointments(role: string | undefined, page: number) {
  const params: PageableParams = { page, size: 10 };
  const isAdmin = role === 'ADMIN';
  const isClient = role === 'CLIENT';
  const isBarber = role === 'BARBER';

  const adminQ = useAllAppointments(params, isAdmin);
  const clientQ = useMyAppointments(params, isClient);
  const barberQ = useMySchedule(params, isBarber);

  if (isAdmin) return adminQ;
  if (isClient) return clientQ;
  return barberQ;
}

/**
 * Cancelar cita — role-aware:
 *   ADMIN  → DELETE /{id}
 *   CLIENT → DELETE /{id}/cancel
 */
export function useCancelAppointment() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      user?.role === 'CLIENT'
        ? appointmentService.cancelMy(id)
        : appointmentService.cancel(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
    },
  });
}

/** Crear cita (ADMIN) */
export function useCreateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AppointmentRequest) => appointmentService.create(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
    },
  });
}

/** Crear cita propia (CLIENT) */
export function useCreateMyAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<AppointmentRequest, 'clientId'>) =>
      appointmentService.createMy(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
    },
  });
}

/** Registrar walk-in (BARBER) — barberId resuelto desde JWT en el backend */
export function useCreateWalkIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: WalkInRequest) => appointmentService.createWalkIn(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
    },
  });
}

/** Marcar cita como NO_SHOW (ADMIN, BARBER) */
export function useMarkNoShow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => appointmentService.markNoShow(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
    },
  });
}
