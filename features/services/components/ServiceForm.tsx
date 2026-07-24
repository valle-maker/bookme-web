'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { serviceSchema, type ServiceFormValues } from '@/features/services/schemas';

interface ServiceFormProps {
  mode: 'create' | 'edit';
  defaultValues?: Partial<ServiceFormValues>;
  onSubmit: (values: ServiceFormValues) => void;
  isLoading: boolean;
  serverError?: string | null;
}

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, error, hint, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">
        {label}<span className="text-red-500 ml-0.5">*</span>
      </label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

const inputClass = (hasError: boolean) =>
  cn(
    'w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground',
    'placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition-colors',
    hasError
      ? 'border-red-400 focus:ring-red-300/40'
      : 'border-border focus:ring-primary/30',
  );

export function ServiceForm({
  mode,
  defaultValues,
  onSubmit,
  isLoading,
  serverError,
}: ServiceFormProps) {
  const isEdit = mode === 'edit';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: '',
      description: '',
      durationMinutes: undefined,
      price: undefined,
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="space-y-5">
      {serverError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-600">{serverError}</p>
        </div>
      )}

      {/* Nombre */}
      <Field label="Nombre" error={errors.name?.message}>
        <input
          {...register('name')}
          type="text"
          placeholder="Ej: Corte clasico"
          maxLength={100}
          disabled={isLoading}
          className={inputClass(!!errors.name)}
        />
      </Field>

      {/* Descripcion */}
      <Field label="Descripcion" error={errors.description?.message}>
        <textarea
          {...register('description')}
          rows={3}
          placeholder="Ej: Corte de cabello tradicional con tijeras y maquina"
          maxLength={255}
          disabled={isLoading}
          className={cn(inputClass(!!errors.description), 'resize-none')}
        />
      </Field>

      {/* Duracion + Precio en grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          label="Duracion (minutos)"
          error={errors.durationMinutes?.message}
          hint="Tiempo estimado del servicio en minutos"
        >
          <input
            {...register('durationMinutes')}
            type="number"
            min={1}
            step={1}
            placeholder="Ej: 45"
            disabled={isLoading}
            className={inputClass(!!errors.durationMinutes)}
          />
        </Field>

        <Field
          label="Precio"
          error={errors.price?.message}
          hint="Precio en la moneda local"
        >
          <input
            {...register('price')}
            type="number"
            min={0.01}
            step={0.01}
            placeholder="Ej: 25000"
            disabled={isLoading}
            className={inputClass(!!errors.price)}
          />
        </Field>
      </div>

      {/* Submit */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {isEdit ? 'Guardar cambios' : 'Crear servicio'}
        </button>
      </div>
    </form>
  );
}
