import { z } from 'zod';

/**
 * Schema ADMIN: creacion de cita con selector de cliente.
 * Refleja AppointmentRequestDTO: clientId @NotNull, barberId @NotNull,
 * serviceId @NotNull, appointmentDate @FutureOrPresent, startTime @NotNull,
 * notes @Size(max=500) opcional.
 */
export const appointmentSchema = z.object({
  clientId: z.coerce
    .number()
    .int()
    .positive({ message: 'Selecciona un cliente' }),
  barberId: z.coerce
    .number()
    .int()
    .positive({ message: 'Selecciona un barbero' }),
  serviceId: z.coerce
    .number()
    .int()
    .positive({ message: 'Selecciona un servicio' }),
  appointmentDate: z.string().min(1, 'La fecha es obligatoria'),
  startTime: z.string().min(1, 'La hora es obligatoria'),
  notes: z.string().max(500, 'Las notas no pueden superar 500 caracteres').optional(),
});

export type AppointmentFormValues = z.infer<typeof appointmentSchema>;

/**
 * Schema CLIENT: creacion de cita propia via POST /appointments/my.
 * No incluye clientId — el backend lo resuelve desde el JWT.
 */
export const appointmentClientSchema = z.object({
  barberId: z.coerce
    .number()
    .int()
    .positive({ message: 'Selecciona un barbero' }),
  serviceId: z.coerce
    .number()
    .int()
    .positive({ message: 'Selecciona un servicio' }),
  appointmentDate: z.string().min(1, 'La fecha es obligatoria'),
  startTime: z.string().min(1, 'La hora es obligatoria'),
  notes: z.string().max(500, 'Las notas no pueden superar 500 caracteres').optional(),
});

export type AppointmentClientFormValues = z.infer<typeof appointmentClientSchema>;

/**
 * Schema BARBER: registro de walk-in via POST /appointments/barber-walkin.
 * No incluye barberId — el backend lo resuelve desde el JWT.
 * Incluye clientId — el barbero selecciona el cliente existente.
 */
export const walkInSchema = z.object({
  clientId: z.coerce
    .number()
    .int()
    .positive({ message: 'Selecciona un cliente' }),
  serviceId: z.coerce
    .number()
    .int()
    .positive({ message: 'Selecciona un servicio' }),
  appointmentDate: z.string().min(1, 'La fecha es obligatoria'),
  startTime: z.string().min(1, 'La hora es obligatoria'),
  notes: z.string().max(500, 'Las notas no pueden superar 500 caracteres').optional(),
});

export type WalkInFormValues = z.infer<typeof walkInSchema>;
