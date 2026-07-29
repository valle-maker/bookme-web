import { z } from 'zod';

/** Schema del formulario de login */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'El email es obligatorio')
    .email('Ingresa un email valido'),
  password: z
    .string()
    .min(1, 'La contrasena es obligatoria'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

/**
 * Schema del formulario de registro publico.
 * Refleja las anotaciones de RegisterRequestDTO:
 *   name, lastName, email, phone: @NotBlank
 *   password: @NotBlank + @Size(min=8)
 * confirmPassword es validacion solo frontend (no va al backend).
 */
export const registerSchema = z
  .object({
    name: z.string().min(1, 'El nombre es obligatorio'),
    lastName: z.string().min(1, 'El apellido es obligatorio'),
    email: z
      .string()
      .min(1, 'El email es obligatorio')
      .email('Ingresa un email valido'),
    phone: z.string().min(1, 'El telefono es obligatorio'),
    password: z
      .string()
      .min(8, 'La contrasena debe tener al menos 8 caracteres'),
    confirmPassword: z.string().min(1, 'Confirma tu contrasena'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contrasenas no coinciden',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'El email es obligatorio').email('Ingresa un email valido'),
});
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: z.string().min(6, 'La contrasena debe tener al menos 6 caracteres'),
    confirmPassword: z.string().min(1, 'Confirma tu contrasena'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Las contrasenas no coinciden',
    path: ['confirmPassword'],
  });
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
