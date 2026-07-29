/** Request body para POST /api/v1/auth/login */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Espejo de RegisterRequestDTO del backend.
 * El backend asigna role=CLIENT automaticamente; no se envía desde el cliente.
 */
export interface RegisterRequest {
  name: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

/**
 * Response de POST /api/v1/auth/login y /api/v1/auth/register.
 */
export interface AuthResponse {
  token: string;
  email: string;
  role: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}
