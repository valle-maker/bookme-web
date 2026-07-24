import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { barberService } from '@/features/barbers/services';
import { queryKeys } from '@/constants/query-keys';
import type { PageableParams } from '@/types/api.types';
import type { BarberRequest } from '@/features/barbers/types';

/** Lista paginada de barberos activos */
export function useBarbers(params: PageableParams = {}) {
  return useQuery({
    queryKey: queryKeys.barbers.list(params),
    queryFn: () => barberService.getAll(params),
  });
}

/** Barbero individual por ID */
export function useBarber(id: number) {
  return useQuery({
    queryKey: queryKeys.barbers.detail(id),
    queryFn: () => barberService.getById(id),
    enabled: id > 0,
  });
}

/** Crear barbero (POST /api/v1/barbers) */
export function useCreateBarber() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: BarberRequest) => barberService.create(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.barbers.lists() });
    },
  });
}

/** Actualizar barbero (PUT /api/v1/barbers/{id}) */
export function useUpdateBarber(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: BarberRequest) => barberService.update(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.barbers.lists() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.barbers.detail(id) });
    },
  });
}

/** Desactivar barbero -- soft delete (DELETE /api/v1/barbers/{id}) */
export function useDeactivateBarber() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => barberService.deactivate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.barbers.lists() });
    },
  });
}
