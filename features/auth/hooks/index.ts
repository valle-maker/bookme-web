import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { authService } from '@/features/auth/services';
import type { LoginRequest, RegisterRequest, AuthResponse } from '@/features/auth/types';
import type { ApiErrorResponse } from '@/types/api.types';

/** Mutation para el login */
export function useLoginMutation() {
  return useMutation<AuthResponse, AxiosError<ApiErrorResponse>, LoginRequest>({
    mutationFn: authService.login,
  });
}

/** Mutation para el registro publico (POST /api/v1/auth/register) */
export function useRegisterMutation() {
  return useMutation<AuthResponse, AxiosError<ApiErrorResponse>, RegisterRequest>({
    mutationFn: authService.register,
  });
}
