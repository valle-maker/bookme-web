import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '@/features/users/services';
import { queryKeys } from '@/constants/query-keys';
import type { PageableParams } from '@/types/api.types';
import type { UserRequest } from '@/features/users/types';

/** Lista paginada de usuarios (ADMIN only) */
export function useUsers(params: PageableParams = {}) {
  return useQuery({
    queryKey: queryKeys.users.list(params),
    queryFn: () => userService.getAll(params),
  });
}

/** Usuario individual por ID */
export function useUser(id: number) {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => userService.getById(id),
    enabled: id > 0,
  });
}

/**
 * Usuarios elegibles para ser registrados como barberos.
 * Incluye roles BARBER y ADMIN — los CLIENT no pueden ser barberos.
 * Estrategia: GET /api/v1/users con size=200 y filtrado client-side.
 * El backend no expone un endpoint con filtro por rol.
 */
export function useBarberUsers() {
  return useQuery({
    queryKey: [...queryKeys.users.lists(), 'barber-eligible'] as const,
    queryFn: () => userService.getAll({ size: 200 }),
    select: (data) =>
      data.content.filter((u) => u.role === 'BARBER' || u.role === 'ADMIN'),
  });
}

/**
 * Usuarios activos con rol CLIENT.
 * Utilizado por el selector de cliente en la creacion de citas (ADMIN only).
 * Estrategia: GET /api/v1/users con size=200 y filtrado client-side por role===CLIENT.
 * El backend devuelve solo usuarios activos (findByActiveTrue).
 */
export function useClientUsers() {
  return useQuery({
    queryKey: [...queryKeys.users.lists(), 'client-eligible'] as const,
    queryFn: () => userService.getAll({ size: 200 }),
    select: (data) => data.content.filter((u) => u.role === 'CLIENT'),
  });
}

/** Crear usuario (POST /api/v1/users) */
export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UserRequest) => userService.create(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
}

/** Actualizar usuario (PUT /api/v1/users/{id}) */
export function useUpdateUser(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UserRequest) => userService.update(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
    },
  });
}

/** Desactivar usuario -- soft delete (DELETE /api/v1/users/{id}) */
export function useDeactivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => userService.deactivate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
}

/** Reactivar usuario (PUT /api/v1/users/{id}/activate) */
export function useActivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => userService.activate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
}
