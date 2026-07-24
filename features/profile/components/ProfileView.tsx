'use client';

import { useState } from 'react';
import {
  AlertCircle, RefreshCw, Mail, Phone, Calendar,
  ShieldCheck, Pencil, Loader2, Check, X, Lock, Eye, EyeOff,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';

import { useMyProfile, useUpdateMyProfile, useChangePassword } from '@/features/profile/hooks';
import {
  profileUpdateSchema, type ProfileUpdateFormValues,
  changePasswordSchema, type ChangePasswordFormValues,
} from '@/features/profile/schemas';
import { formatDateTime, getFullName, getInitials, cn } from '@/lib/utils';
import type { UserRole } from '@/store/auth.store';

// ─── Display maps ─────────────────────────────────────────────────────────────

const ROLE_STYLES: Record<UserRole, string> = {
  ADMIN: 'bg-red-100 text-red-700',
  BARBER: 'bg-blue-100 text-blue-700',
  CLIENT: 'bg-green-100 text-green-700',
};

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrador',
  BARBER: 'Barbero',
  CLIENT: 'Cliente',
};

// ─── UI helpers ───────────────────────────────────────────────────────────────

const inputCls = (hasError: boolean) =>
  cn(
    'w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground',
    'placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition-colors',
    hasError ? 'border-red-400 focus:ring-red-300/40' : 'border-border focus:ring-primary/30',
  );

interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, error, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">
        {label}
        <span className="text-red-500 ml-0.5">*</span>
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

// ─── PasswordInput ────────────────────────────────────────────────────────────

interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError: boolean;
}

function PasswordInput({ hasError, className, disabled, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        className={cn(
          inputCls(hasError),
          'pr-10',
          disabled && 'opacity-60 cursor-not-allowed',
          className,
        )}
      />
      <button
        type="button"
        tabIndex={-1}
        onClick={() => setVisible((v) => !v)}
        disabled={disabled}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors disabled:cursor-not-allowed"
        aria-label={visible ? 'Ocultar contrasena' : 'Mostrar contrasena'}
      >
        {visible ? (
          <EyeOff className="h-4 w-4" />
        ) : (
          <Eye className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}

// ─── DetailRow ────────────────────────────────────────────────────────────────

interface DetailRowProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}

function DetailRow({ icon: Icon, label, value }: DetailRowProps) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
      <div className="h-8 w-8 shrink-0 flex items-center justify-center rounded-lg bg-muted">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground mt-0.5">{value}</p>
      </div>
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function ProfileSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden animate-pulse">
      <div className="p-6 border-b border-border bg-muted/20">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-muted shrink-0" />
          <div className="space-y-2">
            <div className="h-5 bg-muted rounded w-40" />
            <div className="h-5 bg-muted rounded-full w-20" />
          </div>
        </div>
      </div>
      <div className="p-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 py-3 border-b border-border last:border-0">
            <div className="h-8 w-8 rounded-lg bg-muted shrink-0" />
            <div className="space-y-1.5">
              <div className="h-3 bg-muted rounded w-16" />
              <div className="h-4 bg-muted rounded w-48" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── ChangePasswordSection ────────────────────────────────────────────────────

function ChangePasswordSection() {
  const mutation = useChangePassword();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = (values: ChangePasswordFormValues) => {
    mutation.mutate(
      { currentPassword: values.currentPassword, newPassword: values.newPassword },
      {
        onSuccess: () => {
          toast.success('Contrasena actualizada correctamente');
          reset();
        },
        onError: (err) => {
          const raw = isAxiosError(err)
            ? (err.response?.data as { message?: string })?.message
            : undefined;
          toast.error(raw ?? 'No se pudo actualizar la contrasena.');
        },
      },
    );
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-border bg-muted/20">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 flex items-center justify-center rounded-lg bg-muted shrink-0">
            <Lock className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-foreground">Seguridad</h2>
            <p className="text-sm text-muted-foreground">Cambia tu contrasena de acceso.</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="p-6">
        <form
          id="change-password-form"
          onSubmit={(e) => void handleSubmit(onSubmit)(e)}
          noValidate
          className="space-y-5"
        >
          {/* Error de backend inline */}
          {mutation.isError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-sm text-red-600">
                {isAxiosError(mutation.error)
                  ? ((mutation.error.response?.data as { message?: string })?.message ??
                      'No se pudo actualizar la contrasena.')
                  : 'No se pudo actualizar la contrasena.'}
              </p>
            </div>
          )}

          <Field label="Contrasena actual" error={errors.currentPassword?.message}>
            <PasswordInput
              {...register('currentPassword')}
              hasError={!!errors.currentPassword}
              placeholder="••••••••"
              disabled={mutation.isPending}
            />
          </Field>

          <Field label="Nueva contrasena" error={errors.newPassword?.message}>
            <PasswordInput
              {...register('newPassword')}
              hasError={!!errors.newPassword}
              placeholder="Minimo 8 caracteres"
              disabled={mutation.isPending}
            />
          </Field>

          <Field label="Confirmar nueva contrasena" error={errors.confirmPassword?.message}>
            <PasswordInput
              {...register('confirmPassword')}
              hasError={!!errors.confirmPassword}
              placeholder="Repite la nueva contrasena"
              disabled={mutation.isPending}
            />
          </Field>

          <div className="pt-1">
            <button
              type="submit"
              disabled={mutation.isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Cambiar contrasena
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── ProfileView ──────────────────────────────────────────────────────────────

export function ProfileView() {
  const [isEditing, setIsEditing] = useState(false);

  const { data: profile, isLoading, isError, refetch } = useMyProfile();
  const updateMutation = useUpdateMyProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileUpdateFormValues>({
    resolver: zodResolver(profileUpdateSchema),
  });

  const handleStartEdit = () => {
    if (profile) {
      reset({ name: profile.name, lastName: profile.lastName, phone: profile.phone });
    }
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const onSubmit = (values: ProfileUpdateFormValues) => {
    updateMutation.mutate(values, {
      onSuccess: () => {
        toast.success('Perfil actualizado correctamente');
        setIsEditing(false);
      },
      onError: (err) => {
        const raw = isAxiosError(err)
          ? (err.response?.data as { message?: string })?.message
          : undefined;
        toast.error(raw ?? 'No se pudo actualizar el perfil.');
      },
    });
  };

  return (
    <div className="max-w-2xl space-y-4">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-bold text-foreground">Mi perfil</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Gestiona tu informacion personal.
        </p>
      </div>

      {/* Skeleton */}
      {isLoading && <ProfileSkeleton />}

      {/* Error */}
      {!isLoading && isError && (
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
          <div className="flex justify-center">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-foreground">Error al cargar el perfil</p>
          <p className="text-sm text-muted-foreground">
            No se pudo cargar tu informacion. Intenta de nuevo.
          </p>
          <button
            onClick={() => void refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="h-4 w-4" />
            Reintentar
          </button>
        </div>
      )}

      {/* Profile card */}
      {!isLoading && !isError && profile && (
        <>
          <div className="rounded-xl border border-border bg-card overflow-hidden">

            {/* Card header: avatar + nombre + rol + acciones */}
            <div className="p-6 border-b border-border bg-muted/20">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 shrink-0 flex items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">
                    {getInitials(getFullName(profile))}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">
                      {getFullName(profile)}
                    </h2>
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold mt-1',
                        ROLE_STYLES[profile.role],
                      )}
                    >
                      {ROLE_LABELS[profile.role]}
                    </span>
                  </div>
                </div>

                {/* Boton editar / Guardar + Cancelar */}
                {!isEditing ? (
                  <button
                    onClick={handleStartEdit}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors shrink-0"
                  >
                    <Pencil className="h-4 w-4" />
                    Editar perfil
                  </button>
                ) : (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={updateMutation.isPending}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-60"
                    >
                      <X className="h-4 w-4" />
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      form="profile-edit-form"
                      disabled={updateMutation.isPending}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60"
                    >
                      {updateMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      Guardar
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Card body */}
            <div className="p-6">

              {/* Vista modo lectura */}
              {!isEditing && (
                <>
                  <DetailRow icon={Mail} label="Email" value={profile.email} />
                  <DetailRow icon={Phone} label="Telefono" value={profile.phone} />
                  <DetailRow icon={ShieldCheck} label="Rol" value={ROLE_LABELS[profile.role]} />
                  <DetailRow
                    icon={Calendar}
                    label="Miembro desde"
                    value={formatDateTime(profile.createdAt)}
                  />
                </>
              )}

              {/* Vista modo edicion */}
              {isEditing && (
                <form
                  id="profile-edit-form"
                  onSubmit={(e) => void handleSubmit(onSubmit)(e)}
                  noValidate
                  className="space-y-5"
                >
                  <Field label="Nombre" error={errors.name?.message}>
                    <input
                      {...register('name')}
                      type="text"
                      placeholder="Tu nombre"
                      disabled={updateMutation.isPending}
                      className={cn(
                        inputCls(!!errors.name),
                        updateMutation.isPending && 'opacity-60 cursor-not-allowed',
                      )}
                    />
                  </Field>

                  <Field label="Apellido" error={errors.lastName?.message}>
                    <input
                      {...register('lastName')}
                      type="text"
                      placeholder="Tu apellido"
                      disabled={updateMutation.isPending}
                      className={cn(
                        inputCls(!!errors.lastName),
                        updateMutation.isPending && 'opacity-60 cursor-not-allowed',
                      )}
                    />
                  </Field>

                  <Field label="Telefono" error={errors.phone?.message}>
                    <input
                      {...register('phone')}
                      type="tel"
                      placeholder="Tu numero de telefono"
                      disabled={updateMutation.isPending}
                      className={cn(
                        inputCls(!!errors.phone),
                        updateMutation.isPending && 'opacity-60 cursor-not-allowed',
                      )}
                    />
                  </Field>

                  {/* Campos de solo lectura */}
                  <div className="border-t border-border pt-4">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                      Solo lectura
                    </p>
                    <DetailRow icon={Mail} label="Email" value={profile.email} />
                    <DetailRow icon={ShieldCheck} label="Rol" value={ROLE_LABELS[profile.role]} />
                    <DetailRow
                      icon={Calendar}
                      label="Miembro desde"
                      value={formatDateTime(profile.createdAt)}
                    />
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Seccion Seguridad — independiente del formulario de perfil */}
          <ChangePasswordSection />
        </>
      )}
    </div>
  );
}
