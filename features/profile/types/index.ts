/**
 * Espejo de ProfileUpdateRequestDTO del backend.
 * Solo los tres campos que el usuario autenticado puede modificar.
 * email, role, password y active son gestionados por otros flujos.
 */
export interface ProfileUpdateRequest {
  name: string;
  lastName: string;
  phone: string;
}

/**
 * Espejo de ChangePasswordRequestDTO del backend.
 * confirmPassword no se envía — es solo para validación del formulario.
 */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
