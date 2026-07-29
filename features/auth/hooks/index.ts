import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { authService } from '@/features/auth/services';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '@/features/auth/types';
import type { ApiErrorResponse } from '@/types/api.types';

export function useLoginMutation() {
  return useMutation<AuthResponse, AxiosError<ApiErrorResponse>, LoginRequest>({
    mutationFn: authService.login,
  });
}

export function useRegisterMutation() {
  return useMutation<AuthResponse, AxiosError<ApiErrorResponse>, RegisterRequest>({
    mutationFn: authService.register,
  });
}

export function useForgotPassword() {
  return useMutation<void, AxiosError<ApiErrorResponse>, ForgotPasswordRequest>({
    mutationFn: authService.forgotPassword,
  });
}

export function useResetPassword() {
  return useMutation<void, AxiosError<ApiErrorResponse>, ResetPasswordRequest>({
    mutationFn: authService.resetPassword,
  });
}
