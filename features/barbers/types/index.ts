/**
 * Espejo de BarberResponseDTO del backend.
 * barberName = user.name (solo nombre, no apellido -- mapeado por BarberMapper)
 * workStartTime / workEndTime: LocalTime de Java, serializado como "HH:mm:ss"
 * active: incluido en la respuesta (a diferencia de UserResponseDTO)
 */
export interface BarberResponse {
  id: number;
  barberName: string;
  specialities: string;
  workStartTime: string;
  workEndTime: string;
  active: boolean;
}

/**
 * Espejo de BarberRequestDTO del backend.
 * userId: @NotNull -- requerido en create; en update el service lo ignora pero @Valid lo exige.
 * workStartTime/workEndTime: se envian como "HH:mm:ss" para que Spring parsee LocalTime.
 */
export interface BarberRequest {
  userId: number;
  specialities: string;
  workStartTime: string;
  workEndTime: string;
}
