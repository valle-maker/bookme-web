import type { PageableParams } from '@/types/api.types';

/**
 * Key factory para TanStack Query.
 *
 * Centralizar las keys evita colisiones de caché entre features
 * y facilita la invalidación selectiva de queries.
 */
export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    me: () => [...queryKeys.auth.all, 'me'] as const,
  },

  profile: {
    all: ['profile'] as const,
    me: () => [...queryKeys.profile.all, 'me'] as const,
  },

  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (params: PageableParams) => [...queryKeys.users.lists(), params] as const,
    details: () => [...queryKeys.users.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.users.details(), id] as const,
  },

  barbers: {
    all: ['barbers'] as const,
    lists: () => [...queryKeys.barbers.all, 'list'] as const,
    list: (params: PageableParams) => [...queryKeys.barbers.lists(), params] as const,
    details: () => [...queryKeys.barbers.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.barbers.details(), id] as const,
  },

  services: {
    all: ['services'] as const,
    lists: () => [...queryKeys.services.all, 'list'] as const,
    list: (params: PageableParams) => [...queryKeys.services.lists(), params] as const,
    details: () => [...queryKeys.services.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.services.details(), id] as const,
    byBarber: (barberId: number, params?: PageableParams) =>
      [...queryKeys.services.all, 'byBarber', barberId, params] as const,
  },

  appointments: {
    all: ['appointments'] as const,
    lists: () => [...queryKeys.appointments.all, 'list'] as const,
    list: (params: PageableParams) => [...queryKeys.appointments.lists(), params] as const,
    details: () => [...queryKeys.appointments.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.appointments.details(), id] as const,
    byBarber: (barberId: number, params?: PageableParams) =>
      [...queryKeys.appointments.all, 'byBarber', barberId, params] as const,
  },
} as const;
