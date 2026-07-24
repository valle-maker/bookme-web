'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { userSchema, type UserFormValues } from '@/features/users/schemas';

const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Administrador' },
  { value: 'BARBER', label: 'Barbero' },
  { value: 'CLIENT', label: 'Cliente' },
] as const;

interface UserFormProps {
  mode: 'create' | 'edit';
  defaultValues?: Partial<UserFormValues>;
  onSubmit: (values: UserFormValues) => void;
  isLoading: boolean;
  serverError?: string | null;
}

interface FieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}

function Field({ label, error, required, children, hint }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}

const inputClass = (hasError: boolean) =>
  cn(
    'w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground',
    'placeholder:text-muted-foreground focus:outline-none focus:ring-2',
    'transition-colors',
    hasError
      ? 'border-red-400 focus:ring-red-300/40'
      : 'border-border focus:ring-primary/30',
  );

export function UserForm({
  mode,
  defaultValues,
  onSubmit,
  isLoading,
  serverError,
}: UserFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isEdit = mode === 'edit';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: '',
      lastName: '',
      email: '',
      phone: '',
      role: undefined,
      password: '',
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="space-y-5">
      {/* Server error */}
      {serverError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-600">{serverError}</p>
        </div>
      )}

      {/* Nombre + Apellido */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Nombre" required error={errors.name?.message}>
          <input
            {...register('name')}
            type="text"
            placeholder="Juan"
            autoComplete="given-name"
            disabled={isLoading}
            className={inputClass(!!errors.name)}
          />
        </Field>
        <Field label="Apellido" required error={errors.lastName?.message}>
          <input
            {...register('lastName')}
            type="text"
            placeholder="Perez"
            autoComplete="family-name"
            disabled={isLoading}
            className={inputClass(!!errors.lastName)}
          />
        </Field>
      </div>

      {/* Email */}
      <Field label="Email" required error={errors.email?.message}>
        <input
          {...register('email')}
          type="email"
          placeholder="juan@ejemplo.com"
          autoComplete="email"
          disabled={isLoading}
          className={inputClass(!!errors.email)}
        />
      </Field>

      {/* Telefono */}
      <Field label="Telefono" required error={errors.phone?.message}>
        <input
          {...register('phone')}
          type="tel"
          placeholder="+57 300 000 0000"
          autoComplete="tel"
          disabled={isLoading}
          className={inputClass(!!errors.phone)}
        />
      </Field>

      {/* Rol -- editable en create y edit */}
      <Field label="Rol" required error={errors.role?.message}>
        <select
          {...register('role')}
          disabled={isLoading}
          className={cn(
            inputClass(!!errors.role),
            isLoading && 'opacity-60 cursor-not-allowed',
          )}
        >
          <option value="">Seleccionar rol...</option>
          {ROLE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </Field>

      {/* Contrasena */}
      <Field
        label="Contrasena"
        required
        error={errors.password?.message}
        hint={
          isEdit
            ? 'Requerida por el sistema. El valor no actualiza la contrasena actual del usuario.'
            : 'Minimo 8 caracteres.'
        }
      >
        <div className="relative">
          <input
            {...register('password')}
            type={showPassword ? 'text' : 'password'}
            placeholder={isEdit ? 'Ingresa cualquier contrasena valida' : 'Minimo 8 caracteres'}
            autoComplete="new-password"
            disabled={isLoading}
            className={cn(inputClass(!!errors.password), 'pr-10')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </Field>

      {/* Submit */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {isEdit ? 'Guardar cambios' : 'Crear usuario'}
        </button>
      </div>
    </form>
  );
}
