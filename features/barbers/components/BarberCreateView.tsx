'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, AlertCircle, RefreshCw, Users } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';

import { barberCreateSchema, type BarberCreateFormValues } from '@/features/barbers/schemas';
import { useCreateBarber } from '@/features/barbers/hooks';
import { useBarberUsers } from '@/features/users/hooks';
import { toApiTime } from '@/features/barbers/services';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

function extractErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const msg = (error.response?.data as { message?: string })?.message;
    if (status === 404) return 'El usuario indicado no existe o fue desactivado.';
    if (status === 409) return 'Este usuario ya esta registrado como barbero.';
    if (status === 400) return msg ?? 'Los datos enviados no son validos.';
    if (status === 403) return 'No tienes permiso para crear barberos.';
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

export function BarberCreateView() {
  const router = useRouter();
  const mutation = useCreateBarber();
  const { data: barberUsers, isLoading: loadingUsers, isError: usersError, refetch: refetchUsers } = useBarberUsers();

  const { register, handleSubmit, formState: { errors } } = useForm<BarberCreateFormValues>({
    resolver: zodResolver(barberCreateSchema),
  });

  const onSubmit = (values: BarberCreateFormValues) => {
    mutation.mutate(
      {
        userId: values.userId,
        specialities: values.specialities,
        workStartTime: toApiTime(values.workStartTime),
        workEndTime: toApiTime(values.workEndTime),
      },
      {
        onSuccess: (created) => {
          toast.success('Barbero creado correctamente');
          router.push(ROUTES.barbers.detail(created.id));
        },
      },
    );
  };

  return (
    <div className="max-w-2xl space-y-5">
      <Link
        href={ROUTES.barbers.index}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a Barberos
      </Link>

      <div>
        <h1 className="text-xl font-bold text-foreground">Nuevo barbero</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Asigna un usuario con rol Barbero como barbero activo del sistema.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="space-y-5">
          {mutation.isError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-sm text-red-600">{extractErrorMessage(mutation.error)}</p>
            </div>
          )}

          {/* Usuario (selector) */}
          <Field
            label="Usuario"
            error={errors.userId?.message}
            hint="Aparecen usuarios activos con rol Barbero o Administrador. Los clientes no pueden registrarse como barberos."
          >
            {loadingUsers ? (
              <div className={cn(inputCls(false), 'flex items-center gap-2 text-muted-foreground')}>
                <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                Cargando usuarios...
              </div>
            ) : usersError ? (
              <div className="rounded-lg border border-border bg-muted/30 px-3 py-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                  No se pudieron cargar los usuarios.
                </div>
                <button
                  type="button"
                  onClick={() => void refetchUsers()}
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <RefreshCw className="h-3 w-3" />
                  Reintentar
                </button>
              </div>
            ) : barberUsers && barberUsers.length === 0 ? (
              <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4 shrink-0" />
                  No hay usuarios con rol Barbero o Administrador disponibles.
                </div>
                <p className="text-xs text-muted-foreground">
                  Ve a{' '}
                  <Link href={ROUTES.users.index} className="text-primary hover:underline">
                    Usuarios
                  </Link>
                  , selecciona un usuario, edita su rol a <strong>Barbero</strong> y vuelve aqui.
                </p>
                {/* Hidden input so the schema still gets a value if submitted */}
                <input type="hidden" {...register('userId')} value="" />
              </div>
            ) : (
              <select
                {...register('userId')}
                disabled={mutation.isPending}
                className={cn(
                  inputCls(!!errors.userId),
                  mutation.isPending && 'opacity-60 cursor-not-allowed',
                )}
                defaultValue=""
              >
                <option value="">Seleccionar usuario...</option>
                {barberUsers?.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} {u.lastName} &mdash; {u.email}
                  </option>
                ))}
              </select>
            )}
          </Field>

          {/* Especialidades */}
          <Field label="Especialidades" error={errors.specialities?.message}>
            <input
              {...register('specialities')}
              type="text"
              placeholder="Ej: Corte clasico, barba, degradado"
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

          {/* Nota sobre limitacion del sistema */}
          <div className="rounded-lg bg-muted/40 border border-border px-3 py-2.5 text-xs text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">Nota</p>
            <p>
              El selector muestra todos los usuarios con rol Barbero, incluyendo los que ya tienen
              un registro de barbero. Si seleccionas uno ya registrado, el sistema rechazara la
              operacion con un error de duplicado.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={mutation.isPending || loadingUsers || (!!barberUsers && barberUsers.length === 0)}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Crear barbero
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
