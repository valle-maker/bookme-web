import type { UserRole } from '@/store/auth.store';

/** Espejo de UserResponseDTO del backend */
export interface UserResponse {
  id: number;
  name: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  active: boolean;
}

/**
 * Espejo de UserRequestDTO del backend.
 * - role: requerido por @NotNull (CREATE lo usa; UPDATE lo ignora en el service)
 * - password: requerido por @NotBlank (CREATE lo usa; UPDATE lo ignora en el service)
 */
export interface UserRequest {
  name: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  password: string;
}
