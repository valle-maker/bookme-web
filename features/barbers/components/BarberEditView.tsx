'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { useEffect } from 'react';

import { barberEditSchema, type BarberEditFormValues } from '@/features/barbers/schemas';
import { useBarber, useUpdateBarber } from '@/features/barbers/hooks';
import { toApiTime, toDisplayTime } from '@/features/barbers/services';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

function extractErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const msg = (error.response?.data as { message?: string })?.message;
    if (status === 400) return msg ?? 'Los datos enviados no son validos.';
    if (status === 403) return 'No tienes permiso para editar barberos.';
    if (status === 404) return 'El barbero no fue encontrado.';
  }
  return 'Ocurrio un error. Intenta de nuevo.';
}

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
        {label}<span className="text-red-500 ml-0.5">*</span>
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

function EditSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-5 animate-pulse">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="space-y-1.5">
          <div className="h-4 bg-muted rounded w-24" />
          <div className="h-9 bg-muted rounded w-full" />
        </div>
      ))}
      <div className="h-9 bg-muted rounded w-36 mt-2" />
    </div>
  );
}

interface BarberEditViewProps {
  barberId: number;
}

export function BarberEditView({ barberId }: BarberEditViewProps) {
  const router = useRouter();
  const { data: barber, isLoading, isError, error, refetch } = useBarber(barberId);
  const mutation = useUpdateBarber(barberId);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<BarberEditFormValues>({
    resolver: zodResolver(barberEditSchema),
  });

  /* Pre-llenar el formulario cuando carguen los datos */
  useEffect(() => {
    if (barber) {
      reset({
        specialities: barber.specialities,
        workStartTime: toDisplayTime(barber.workStartTime),
        workEndTime: toDisplayTime(barber.workEndTime),
      });
    }
  }, [barber, reset]);

  const onSubmit = (values: BarberEditFormValues) => {
    mutation.mutate(
      {
        userId: 0,                                    // @NotNull requerido; service lo ignora en update
        specialities: values.specialities,
        workStartTime: toApiTime(values.workStartTime),
        workEndTime: toApiTime(values.workEndTime),
      },
      {
        onSuccess: () => {
          toast.success('Barbero actualizado correctamente');
          router.push(ROUTES.barbers.detail(barberId));
        },
      },
    );
  };

  return (
    <div className="max-w-2xl space-y-5">
      <Link
        href={ROUTES.barbers.detail(barberId)}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al detalle
      </Link>

      <div>
        <h1 className="text-xl font-bold text-foreground">Editar barbero</h1>
        {barber && (
          <p className="text-sm text-muted-foreground mt-0.5">
            Editando a <span className="font-medium text-foreground">{barber.barberName}</span>.
            Puedes modificar especialidades y horario.
          </p>
        )}
      </div>

      {isLoading && <EditSkeleton />}

      {isError && (
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
          <div className="flex justify-center">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-foreground">No se pudo cargar el barbero</p>
          <p className="text-sm text-muted-foreground">{extractErrorMessage(error)}</p>
          <button
            onClick={() => void refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="h-4 w-4" />
            Reintentar
          </button>
        </div>
      )}

      {barber && (
        <div className="rounded-xl border border-border bg-card p-6">
          <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="space-y-5">
            {mutation.isError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-sm text-red-600">{extractErrorMessage(mutation.error)}</p>
              </div>
            )}

            {/* Especialidades */}
            <Field label="Especialidades" error={errors.specialities?.message}>
              <input
                {...register('specialities')}
                type="text"
                disabled={mutation.isPending}
                className={inputCls(!!errors.specialities)}
              />
            </Field>

            {/* Horario */}
            <div className="grid grid-cols-2 gap-4">
              <Field label="Hora de inicio" error={errors.workStartTime?.message}>
                <input
                  {...register('workStartTime')}
                  type="time"
                  disabled={mutation.isPending}
                  className={inputCls(!!errors.workStartTime)}
                />
              </Field>
              <Field label="Hora de fin" error={errors.workEndTime?.message}>
                <input
                  {...register('workEndTime')}
                  type="time"
                  disabled={mutation.isPending}
                  className={inputCls(!!errors.workEndTime)}
                />
              </Field>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={mutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
