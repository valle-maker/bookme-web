import { z } from 'zod';

/**
 * Schema unificado para crear y editar un servicio.
 * Un mismo schema aplica porque los campos son identicos en POST y PUT.
 *
 * durationMinutes: entero positivo (minimo 1 min)
 * price:           numero positivo mayor a 0 (BigDecimal en backend)
 */
export const serviceSchema = z.object({
  name: z
    .string()
    .min(1, 'El nombre es requerido')
    .max(100, 'Maximo 100 caracteres'),
  description: z
    .string()
    .min(1, 'La descripcion es requerida')
    .max(255, 'Maximo 255 caracteres'),
  durationMinutes: z.coerce
    .number({
      required_error: 'La duracion es requerida',
      invalid_type_error: 'Ingresa un numero valido',
    })
    .int('Debe ser un numero entero')
    .positive('Debe ser mayor a 0'),
  price: z.coerce
    .number({
      required_error: 'El precio es requerido',
      invalid_type_error: 'Ingresa un precio valido',
    })
    .positive('El precio debe ser mayor a 0'),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;
