import { z } from 'zod';

/**
 * Validacion del formulario de edicion de perfil.
 * Mirrors las restricciones de ProfileUpdateRequestDTO (@NotBlank, @Size(max=100)).
 */
export const profileUpdateSchema = z.object({
  name: z
    .string()
    .min(1, 'El nombre es obligatorio')
    .max(100, 'Maximo 100 caracteres'),
  lastName: z
    .string()
    .min(1, 'El apellido es obligatorio')
    .max(100, 'Maximo 100 caracteres'),
  phone: z
    .string()
    .min(1, 'El telefono es obligatorio')
    .max(100, 'Maximo 100 caracteres'),
});

export type ProfileUpdateFormValues = z.infer<typeof profileUpdateSchema>;

/**
 * Validacion del formulario de cambio de contrasena.
 * Mirrors las restricciones de ChangePasswordRequestDTO (@NotBlank, @Size(min=8)).
 * confirmPassword existe solo en el frontend para validar coincidencia.
 */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'La contrasena actual es obligatoria'),
    newPassword: z
      .string()
      .min(8, 'La nueva contrasena debe tener al menos 8 caracteres'),
    confirmPassword: z.string().min(1, 'Confirma la nueva contrasena'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Las contrasenas no coinciden',
    path: ['confirmPassword'],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
