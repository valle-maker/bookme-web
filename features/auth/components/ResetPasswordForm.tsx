'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import { isAxiosError } from 'axios';

import { resetPasswordSchema, type ResetPasswordFormValues } from '@/features/auth/schemas';
import { useResetPassword } from '@/features/auth/hooks';

interface Props {
  token: string;
}

export function ResetPasswordForm({ token }: Props) {
  const [done, setDone] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const mutation = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = (values: ResetPasswordFormValues) => {
    mutation.mutate(
      { token, newPassword: values.newPassword },
      { onSuccess: () => setDone(true) }
    );
  };

  if (!token) {
    return (
      <div className="text-center space-y-3">
        <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
        <p className="text-sm text-foreground font-medium">Enlace inválido</p>
        <p className="text-sm text-muted-foreground">
          El enlace de recuperación no es válido o ha expirado.
        </p>
        <Link href="/forgot-password" className="text-sm text-primary hover:underline">
          Solicitar uno nuevo
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="h-14 w-14 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="h-7 w-7 text-green-600" />
          </div>
        </div>
        <h2 className="text-lg font-semibold text-foreground">Contraseña actualizada</h2>
        <p className="text-sm text-muted-foreground">
          Tu contraseña fue restablecida exitosamente.
        </p>
        <Link
          href="/login"
          className="inline-block w-full rounded-lg bg-primary py-2.5 text-center text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
        >
          Iniciar sesión
        </Link>
      </div>
    );
  }

  const serverError =
    isAxiosError(mutation.error) && mutation.error.response?.data?.message
      ? mutation.error.response.data.message
      : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">
          Nueva contraseña
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type={showPwd ? 'text' : 'password'}
            placeholder="Mínimo 6 caracteres"
            {...register('newPassword')}
            className="w-full rounded-lg border border-border bg-card py-2.5 pl-9 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            type="button"
            onClick={() => setShowPwd((p) => !p)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.newPassword && (
          <p className="mt-1 text-xs text-red-500">{errors.newPassword.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-1.5">
          Confirmar contraseña
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type={showConfirm ? 'text' : 'password'}
            placeholder="Repite la contraseña"
            {...register('confirmPassword')}
            className="w-full rounded-lg border border-border bg-card py-2.5 pl-9 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            type="button"
            onClick={() => setShowConfirm((p) => !p)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="mt-1 text-xs text-red-500">{errors.confirmPassword.message}</p>
        )}
      </div>

      {serverError && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-600">
          {serverError}
          {serverError.includes('expirado') && (
            <span>
              {' '}
              <Link href="/forgot-password" className="underline font-medium">
                Solicita uno nuevo
              </Link>
            </span>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="w-full rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60"
      >
        {mutation.isPending ? 'Guardando...' : 'Restablecer contraseña'}
      </button>
    </form>
  );
}
