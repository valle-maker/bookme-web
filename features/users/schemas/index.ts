import { z } from 'zod';

const ROLES = ['ADMIN', 'BARBER', 'CLIENT'] as const;

/**
 * Schema unico para crear y editar usuarios.
 * Refleja exactamente los constraints de UserRequestDTO:
 *   name, lastName: NotBlank, max 100
 *   email: NotBlank, Email
 *   phone: NotBlank, max 100
 *   role: NotNull
 *   password: NotBlank, min 8
 */
export const userSchema = z.object({
  name: z
    .string()
    .min(1, 'El nombre es requerido')
    .max(100, 'Maximo 100 caracteres'),
  lastName: z
    .string()
    .min(1, 'El apellido es requerido')
    .max(100, 'Maximo 100 caracteres'),
  email: z
    .string()
    .min(1, 'El email es requerido')
    .email('Ingresa un email valido'),
  phone: z
    .string()
    .min(1, 'El telefono es requerido')
    .max(100, 'Maximo 100 caracteres'),
  role: z.enum(ROLES, {
    required_error: 'El rol es requerido',
    invalid_type_error: 'Rol invalido',
  }),
  password: z
    .string()
    .min(8, 'La contrasena debe tener al menos 8 caracteres'),
});

export type UserFormValues = z.infer<typeof userSchema>;
