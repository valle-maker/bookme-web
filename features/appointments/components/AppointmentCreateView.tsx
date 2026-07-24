'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { Loader2, CalendarPlus } from 'lucide-react';

import { appointmentSchema, type AppointmentFormValues } from '@/features/appointments/schemas';
import { useCreateAppointment } from '@/features/appointments/hooks';
import { useBarbers } from '@/features/barbers/hooks';
import { useServices } from '@/features/services/hooks';
import { useClientUsers } from '@/features/users/hooks';
import { cn } from '@/lib/utils';

/**
 * Convierte "HH:mm" (valor del input[type=time]) a "HH:mm:ss"
 * que Java LocalTime espera al deserializar.
 */
function toJavaLocalTime(time: string): string {
  return time.length === 5 ? `${time}:00` : time;
}

/**
 * Traduce mensajes de error del backend a espanol.
 * Solo mensajes de negocio definidos en AppointmentService.
 */
function translateError(message: string): string {
  const map: Record<string, string> = {
    'Appointment is outside barber\'s working hours':
      'El horario solicitado esta fuera del horario laboral del barbero.',
    'Barber already has an appointment during this time slot':
      'El barbero ya tiene una cita en ese horario.',
    'User is not active': 'El cliente seleccionado no esta activo.',
    'Barber is not active': 'El barbero seleccionado no esta activo.',
    'Service is not active': 'El servicio seleccionado no esta activo.',
    'User not found': 'Cliente no encontrado.',
    'Barber not found': 'Barbero no encontrado.',
    'Service not found': 'Servicio no encontrado.',
  };
  return map[message] ?? message;
}

export function AppointmentCreateView() {
  const router = useRouter();

  const { data: clientsData, isLoading: loadingClients } = useClientUsers();
  const { data: barbersData, isLoading: loadingBarbers } = useBarbers({ size: 200 });
  const { data: servicesData, isLoading: loadingServices } = useServices({ size: 200 });

  const { mutate: createAppointment, isPending } = useCreateAppointment();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
  });

  const selectedBarberId = watch('barberId');
  const selectedBarber = barbersData?.content.find(
    (b) => b.id === Number(selectedBarberId),
  );

  const selectedServiceId = watch('serviceId');
  const selectedService = servicesData?.content.find(
    (s) => s.id === Number(selectedServiceId),
  );

  const today = new Date().toISOString().slice(0, 10);

  const onSubmit = (values: AppointmentFormValues) => {
    createAppointment(
      {
        clientId: values.clientId,
        barberId: values.barberId,
        serviceId: values.serviceId,
        appointmentDate: values.appointmentDate,
        startTime: toJavaLocalTime(values.startTime),
        notes: values.notes?.trim() || undefined,
      },
      {
        onSuccess: (data) => {
          toast.success('Cita creada correctamente');
          router.push(`/appointments/${data.id}`);
        },
        onError: (error) => {
          if (isAxiosError(error)) {
            const message = error.response?.data?.message as string | undefined;
            toast.error(message ? translateError(message) : 'No se pudo crear la cita');
          } else {
            toast.error('Ocurrio un error inesperado');
          }
        },
      },
    );
  };

  const inputClass = (hasError: boolean) =>
    cn(
      'w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground',
      'focus:outline-none focus:ring-2 focus:ring-primary/30',
      'disabled:opacity-60',
      hasError ? 'border-destructive' : 'border-border',
    );

  const isLoading = loadingClients || loadingBarbers || loadingServices;

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <CalendarPlus className="h-5 w-5" />
          Nueva cita
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Completa los datos para registrar una nueva cita.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {/* Cliente */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Cliente</label>
          <select
            {...register('clientId')}
            disabled={isLoading || isPending}
            className={inputClass(!!errors.clientId)}
          >
            <option value="">
              {loadingClients ? 'Cargando clientes...' : 'Seleccionar cliente...'}
            </option>
            {clientsData?.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} {u.lastName} ({u.email})
              </option>
            ))}
          </select>
          {errors.clientId && (
            <p className="text-xs text-destructive">{errors.clientId.message}</p>
          )}
          {!loadingClients && clientsData?.length === 0 && (
            <p className="text-xs text-muted-foreground">
              No hay usuarios con rol CLIENT disponibles.
            </p>
          )}
        </div>

        {/* Barbero */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Barbero</label>
          <select
            {...register('barberId')}
            disabled={isLoading || isPending}
            className={inputClass(!!errors.barberId)}
          >
            <option value="">
              {loadingBarbers ? 'Cargando barberos...' : 'Seleccionar barbero...'}
            </option>
            {barbersData?.content
              .filter((b) => b.active)
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.barberName}
                </option>
              ))}
          </select>
          {errors.barberId && (
            <p className="text-xs text-destructive">{errors.barberId.message}</p>
          )}
          {selectedBarber && (
            <p className="text-xs text-muted-foreground">
              Horario laboral: {selectedBarber.workStartTime.slice(0, 5)} &mdash;{' '}
              {selectedBarber.workEndTime.slice(0, 5)}
            </p>
          )}
        </div>

        {/* Servicio */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Servicio</label>
          <select
            {...register('serviceId')}
            disabled={isLoading || isPending}
            className={inputClass(!!errors.serviceId)}
          >
            <option value="">
              {loadingServices ? 'Cargando servicios...' : 'Seleccionar servicio...'}
            </option>
            {servicesData?.content
              .filter((s) => s.active)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} &mdash; {s.durationMinutes} min &mdash; ${s.price}
                </option>
              ))}
          </select>
          {errors.serviceId && (
            <p className="text-xs text-destructive">{errors.serviceId.message}</p>
          )}
          {selectedService && (
            <p className="text-xs text-muted-foreground">
              Duracion: {selectedService.durationMinutes} minutos. El horario de fin lo calcula
              el sistema automaticamente.
            </p>
          )}
        </div>

        {/* Fecha */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Fecha</label>
          <input
            type="date"
            {...register('appointmentDate')}
            min={today}
            disabled={isPending}
            className={inputClass(!!errors.appointmentDate)}
          />
          {errors.appointmentDate && (
            <p className="text-xs text-destructive">{errors.appointmentDate.message}</p>
          )}
        </div>

        {/* Hora de inicio */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Hora de inicio</label>
          <input
            type="time"
            {...register('startTime')}
            disabled={isPending}
            className={inputClass(!!errors.startTime)}
          />
          {errors.startTime && (
            <p className="text-xs text-destructive">{errors.startTime.message}</p>
          )}
          {selectedBarber && (
            <p className="text-xs text-muted-foreground">
              Debe estar dentro del horario laboral del barbero:{' '}
              {selectedBarber.workStartTime.slice(0, 5)} &mdash;{' '}
              {selectedBarber.workEndTime.slice(0, 5)}
            </p>
          )}
        </div>

        {/* Notas */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">
            Notas <span className="text-muted-foreground font-normal">(opcional)</span>
          </label>
          <textarea
            {...register('notes')}
            rows={3}
            maxLength={500}
            disabled={isPending}
            placeholder="Informacion adicional sobre la cita..."
            className={cn(inputClass(!!errors.notes), 'resize-none')}
          />
          {errors.notes && (
            <p className="text-xs text-destructive">{errors.notes.message}</p>
          )}
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={isPending || isLoading}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5',
              'text-sm font-semibold text-primary-foreground',
              'hover:opacity-90 transition-opacity',
              'disabled:opacity-60 disabled:cursor-not-allowed',
            )}
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {isPending ? 'Guardando...' : 'Crear cita'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            disabled={isPending}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-60"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
