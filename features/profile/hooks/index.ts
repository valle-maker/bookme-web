import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { profileService } from '@/features/profile/services';
import type { ProfileUpdateRequest, ChangePasswordRequest } from '@/features/profile/types';

/** Perfil del usuario autenticado — GET /api/v1/users/me */
export function useMyProfile() {
  return useQuery({
    queryKey: queryKeys.profile.me(),
    queryFn: () => profileService.getMe(),
  });
}

/** Actualizar name, lastName y phone — PUT /api/v1/users/me */
export function useUpdateMyProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ProfileUpdateRequest) => profileService.updateMe(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile.me() });
    },
  });
}

/** Cambiar contrasena del usuario autenticado — PUT /api/v1/users/me/password */
export function useChangePassword() {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) => profileService.changePassword(data),
  });
}
