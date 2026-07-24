'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';

import { registerSchema, type RegisterFormValues } from '@/features/auth/schemas';
import { useRegisterMutation } from '@/features/auth/hooks';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

function extractErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) return 'No se pudo conectar con el servidor. Verifica tu conexion.';
    const status = error.response.status;
    if (status === 409) return 'Este email ya esta registrado. Intenta iniciar sesion.';
    if (status === 400) {
      const msg = (error.response.data as { message?: string })?.message;
      if (msg) return msg;
      return 'Los datos ingresados no son validos.';
    }
  }
  return 'Ocurrio un error al crear la cuenta. Intenta de nuevo.';
}

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { mutate: register, isPending, isError, error } = useRegisterMutation();

  const {
    register: field,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = ({ confirmPassword: _omit, ...payload }: RegisterFormValues) => {
    register(payload, {
      onSuccess: () => {
        toast.success('Cuenta creada correctamente. Ya puedes iniciar sesion.');
        router.push(ROUTES.login);
      },
    });
  };

  const inputCls = (hasError: boolean) =>
    cn(
      'w-full rounded-lg border bg-background px-3.5 py-2.5 text-sm text-foreground',
      'placeholder:text-muted-foreground outline-none transition-colors',
      'focus:border-foreground focus:ring-1 focus:ring-foreground',
      'disabled:cursor-not-allowed disabled:opacity-50',
      hasError ? 'border-destructive' : 'border-input',
    );

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="space-y-4">
      {/* Server error */}
      {isError && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3">
          <p className="text-sm text-destructive">{extractErrorMessage(error)}</p>
        </div>
      )}

      {/* Nombre + Apellido */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="name" className="block text-sm font-medium text-foreground">
            Nombre
          </label>
          <input
            {...field('name')}
            id="name"
            type="text"
            autoComplete="given-name"
            placeholder="Juan"
            disabled={isPending}
            className={inputCls(!!errors.name)}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="lastName" className="block text-sm font-medium text-foreground">
            Apellido
          </label>
          <input
            {...field('lastName')}
            id="lastName"
            type="text"
            autoComplete="family-name"
            placeholder="Perez"
            disabled={isPending}
            className={inputCls(!!errors.lastName)}
          />
          {errors.lastName && (
            <p className="text-xs text-destructive">{errors.lastName.message}</p>
          )}
        </div>
      </div>

      {/* Email */}
      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-sm font-medium text-foreground">
          Email
        </label>
        <input
          {...field('email')}
          id="email"
          type="email"
          autoComplete="email"
          placeholder="juan@ejemplo.com"
          disabled={isPending}
          className={inputCls(!!errors.email)}
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      {/* Telefono */}
      <div className="space-y-1.5">
        <label htmlFor="phone" className="block text-sm font-medium text-foreground">
          Telefono
        </label>
        <input
          {...field('phone')}
          id="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+57 300 000 0000"
          disabled={isPending}
          className={inputCls(!!errors.phone)}
        />
        {errors.phone && (
          <p className="text-xs text-destructive">{errors.phone.message}</p>
        )}
      </div>

      {/* Contrasena */}
      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-sm font-medium text-foreground">
          Contrasena
        </label>
        <div className="relative">
          <input
            {...field('password')}
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Minimo 8 caracteres"
            disabled={isPending}
            className={cn(inputCls(!!errors.password), 'pr-11')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            disabled={isPending}
            aria-label={showPassword ? 'Ocultar contrasena' : 'Mostrar contrasena'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
      </div>

      {/* Confirmar contrasena */}
      <div className="space-y-1.5">
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground">
          Confirmar contrasena
        </label>
        <div className="relative">
          <input
            {...field('confirmPassword')}
            id="confirmPassword"
            type={showConfirm ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repite tu contrasena"
            disabled={isPending}
            className={cn(inputCls(!!errors.confirmPassword), 'pr-11')}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            disabled={isPending}
            aria-label={showConfirm ? 'Ocultar contrasena' : 'Mostrar contrasena'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
          >
            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending}
        className={cn(
          'w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground',
          'flex items-center justify-center gap-2',
          'transition-opacity hover:opacity-90',
          'disabled:cursor-not-allowed disabled:opacity-60',
        )}
      >
        {isPending ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Creando cuenta...
          </>
        ) : (
          'Crear cuenta'
        )}
      </button>
    </form>
  );
}
