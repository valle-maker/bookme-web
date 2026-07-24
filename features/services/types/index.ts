/**
 * Espejo de BarberServiceResponseDTO del backend.
 * BigDecimal serializa como numero JSON.
 */
export interface ServiceResponse {
  id: number;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  active: boolean;
}

/**
 * Espejo de BarberServiceRequestDTO del backend.
 * Campos requeridos por @Valid:
 *   - name:            @NotBlank, @Size(max=100)
 *   - description:     @NotBlank, @Size(max=255)
 *   - durationMinutes: @Positive (int)
 *   - price:           @NotNull, @DecimalMin("0.0", inclusive=false)
 * No existe campo barberId -- los servicios son un catalogo global.
 */
export interface ServiceRequest {
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
}
