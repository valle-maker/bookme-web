import { z } from 'zod';

const timeRegex = /^\d{2}:\d{2}$/;
const timeMsg = 'Formato invalido. Usa HH:mm';

/**
 * Schema para CREAR un barbero.
 * userId: obligatorio -- debe ser un usuario activo con rol BARBER.
 * workStartTime debe ser anterior a workEndTime (validado por el backend tambien).
 */
export const barberCreateSchema = z
  .object({
    userId: z.coerce
      .number({
        required_error: 'El ID de usuario es requerido',
        invalid_type_error: 'Ingresa un numero valido',
      })
      .int('Debe ser un entero')
      .positive('Debe ser mayor a 0'),
    specialities: z
      .string()
      .min(1, 'Las especialidades son requeridas')
      .max(100, 'Maximo 100 caracteres'),
    workStartTime: z.string().min(1, 'La hora de inicio es requerida').regex(timeRegex, timeMsg),
    workEndTime: z.string().min(1, 'La hora de fin es requerida').regex(timeRegex, timeMsg),
  })
  .refine((d) => d.workStartTime < d.workEndTime, {
    message: 'La hora de inicio debe ser anterior a la hora de fin',
    path: ['workEndTime'],
  });

export type BarberCreateFormValues = z.infer<typeof barberCreateSchema>;

/**
 * Schema para EDITAR un barbero.
 * userId NO se incluye: el service solo actualiza specialities, workStartTime, workEndTime.
 * Se envia userId=0 como placeholder para pasar @NotNull del DTO (el backend lo ignora en update).
 */
export const barberEditSchema = z
  .object({
    specialities: z
      .string()
      .min(1, 'Las especialidades son requeridas')
      .max(100, 'Maximo 100 caracteres'),
    workStartTime: z.string().min(1, 'La hora de inicio es requerida').regex(timeRegex, timeMsg),
    workEndTime: z.string().min(1, 'La hora de fin es requerida').regex(timeRegex, timeMsg),
  })
  .refine((d) => d.workStartTime < d.workEndTime, {
    message: 'La hora de inicio debe ser anterior a la hora de fin',
    path: ['workEndTime'],
  });

export type BarberEditFormValues = z.infer<typeof barberEditSchema>;
