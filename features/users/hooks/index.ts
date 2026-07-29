import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '@/features/users/services';
import type { UserListParams } from "@/features/users/services";
import { queryKeys } from '@/constants/query-keys';
import type { UserRequest } from '@/features/users/types';

export function useUsers(params: UserListParams = {}) {
  return useQuery({
    queryKey: [...queryKeys.users.lists(), params] as const,
    queryFn: () => userService.getAll(params),
  });
}

export function useUser(id: number) {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => userService.getById(id),
    enabled: id > 0,
  });
}

export function useBarberUsers() {
  return useQuery({
    queryKey: [...queryKeys.users.lists(), 'barber-eligible'] as const,
    queryFn: () => userService.getAll({ size: 200 }),
    select: (data) =>
      data.content.filter((u) => u.role === 'BARBER' || u.role === 'ADMIN'),
  });
}

export function useClientUsers() {
  return useQuery({
    queryKey: [...queryKeys.users.lists(), 'client-eligible'] as const,
    queryFn: () => userService.getAll({ size: 200 }),
    select: (data) => data.content.filter((u) => u.role === 'CLIENT'),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UserRequest) => userService.create(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
}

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

export function useDeactivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => userService.deactivate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
}

export function useActivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => userService.activate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
}
