import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceService } from '@/features/services/services';
import { queryKeys } from '@/constants/query-keys';
import type { PageableParams } from '@/types/api.types';
import type { ServiceRequest } from '@/features/services/types';

/** Lista paginada de servicios activos */
export function useServices(params: PageableParams = {}) {
  return useQuery({
    queryKey: queryKeys.services.list(params),
    queryFn: () => serviceService.getAll(params),
  });
}

/** Servicio individual por ID */
export function useService(id: number) {
  return useQuery({
    queryKey: queryKeys.services.detail(id),
    queryFn: () => serviceService.getById(id),
    enabled: id > 0,
  });
}

/** Crear servicio (POST /api/v1/services) */
export function useCreateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ServiceRequest) => serviceService.create(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.services.lists() });
    },
  });
}

/** Actualizar servicio (PUT /api/v1/services/{id}) */
export function useUpdateService(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ServiceRequest) => serviceService.update(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.services.lists() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.services.detail(id) });
    },
  });
}

/** Desactivar servicio -- soft delete (DELETE /api/v1/services/{id}) */
export function useDeactivateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => serviceService.deactivate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.services.lists() });
    },
  });
}
