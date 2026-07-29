'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import Link from 'next/link';

import { loginSchema, type LoginFormValues } from '@/features/auth/schemas';
import { useLoginMutation } from '@/features/auth/hooks';
import { AUTH_STORAGE_KEYS } from '@/store/auth.store';
import { cn } from '@/lib/utils';

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const { mutate: login, isPending } = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormValues) => {
    login(data, {
      onSuccess: (response) => {
        localStorage.setItem(AUTH_STORAGE_KEYS.token, response.token);
        localStorage.setItem(
          AUTH_STORAGE_KEYS.user,
          JSON.stringify({ email: response.email, role: response.role }),
        );
        toast.success('Sesion iniciada correctamente');
        window.location.href = '/dashboard';
      },
      onError: (error) => {
        if (isAxiosError(error)) {
          if (!error.response) {
            toast.error('No se pudo conectar con el servidor. Verifica tu conexion.');
            return;
          }
          const message = error.response.data?.message;
          if (message === 'Invalid email or password') {
            toast.error('Email o contrasena incorrectos');
          } else if (message === 'Account is deactivated') {
            toast.error('Tu cuenta esta desactivada. Contacta al administrador.');
          } else {
            toast.error(message ?? 'Error al iniciar sesion');
          }
        } else {
          toast.error('Ocurrio un error inesperado');
        }
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {/* Email */}
      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-sm font-medium text-foreground">
          Email
        </label>
        <input
          {...register('email')}
          id="email"
          type="email"
          autoComplete="email"
          placeholder="tu@email.com"
          disabled={isPending}
          className={cn(
            'w-full rounded-lg border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground',
            'outline-none transition-colors',
            'focus:border-foreground focus:ring-1 focus:ring-foreground',
            'disabled:cursor-not-allowed disabled:opacity-50',
            errors.email ? 'border-destructive' : 'border-input',
          )}
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      {/* Password */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="block text-sm font-medium text-foreground">
            Contrasena
          </label>
          <Link
            href="/forgot-password"
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
        <div className="relative">
          <input
            {...register('password')}
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Tu contrasena"
            disabled={isPending}
            className={cn(
              'w-full rounded-lg border bg-background px-3.5 py-2.5 pr-11 text-sm text-foreground placeholder:text-muted-foreground',
              'outline-none transition-colors',
              'focus:border-foreground focus:ring-1 focus:ring-foreground',
              'disabled:cursor-not-allowed disabled:opacity-50',
              errors.password ? 'border-destructive' : 'border-input',
            )}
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
            Iniciando sesion...
          </>
        ) : (
          'Iniciar sesion'
        )}
      </button>
    </form>
  );
}
