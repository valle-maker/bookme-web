'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { Loader2, CalendarPlus, Clock, AlertCircle } from 'lucide-react';

import {
  appointmentClientSchema,
  type AppointmentClientFormValues,
} from '@/features/appointments/schemas';
import { useCreateMyAppointment } from '@/features/appointments/hooks';
import { useBarbers } from '@/features/barbers/hooks';
import { useServices } from '@/features/services/hooks';
import { useBarberAvailability } from '@/features/barber-blocks/hooks';
import { cn } from '@/lib/utils';

function toJavaLocalTime(time: string): string {
  return time.length === 5 ? `${time}:00` : time;
}

function formatTime(iso: string): string {
  // iso is "2024-01-15T14:00:00"
  return iso.slice(11, 16);
}

function translateError(message: string): string {
  const map: Record<string, string> = {
    "Appointment is outside barber's working hours":
      'El horario solicitado esta fuera del horario laboral del barbero.',
    'Barber already has an appointment during this time slot':
      'El barbero ya tiene una cita en ese horario.',
    'El barbero no está disponible en ese horario':
      'El barbero tiene un bloqueo en ese horario.',
    'User is not active': 'Tu cuenta no esta activa. Contacta con el administrador.',
    'Barber is not active': 'El barbero seleccionado no esta activo.',
    'Service is not active': 'El servicio seleccionado no esta activo.',
    'User not found': 'No se encontro tu cuenta.',
    'Barber not found': 'Barbero no encontrado.',
    'Service not found': 'Servicio no encontrado.',
  };
  return map[message] ?? message;
}

export function AppointmentCreateClientView() {
  const router = useRouter();

  const { data: barbersData, isLoading: loadingBarbers } = useBarbers({ size: 200 });
  const { data: servicesData, isLoading: loadingServices } = useServices({ size: 200 });
  const { mutate: createMyAppointment, isPending } = useCreateMyAppointment();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<AppointmentClientFormValues>({
    resolver: zodResolver(appointmentClientSchema),
  });

  const selectedBarberId = watch('barberId');
  const selectedDate = watch('appointmentDate');

  const selectedBarber = barbersData?.content.find(
    (b) => b.id === Number(selectedBarberId),
  );
  const selectedService = servicesData?.content.find(
    (s) => s.id === Number(watch('serviceId')),
  );

  // Disponibilidad: se activa solo cuando hay barbero Y fecha
  const { data: availability, isLoading: loadingAvailability } = useBarberAvailability(
    selectedBarberId ? Number(selectedBarberId) : null,
    selectedDate || null,
  );

  const today = new Date().toISOString().slice(0, 10);

  const onSubmit = (values: AppointmentClientFormValues) => {
    createMyAppointment(
      {
        barberId: values.barberId,
        serviceId: values.serviceId,
        appointmentDate: values.appointmentDate,
        startTime: toJavaLocalTime(values.startTime),
        notes: values.notes?.trim() || undefined,
      },
      {
        onSuccess: (data) => {
          toast.success('Cita reservada correctamente');
          router.push(`/appointments/${data.id}`);
        },
        onError: (error) => {
          if (isAxiosError(error)) {
            const message = error.response?.data?.message as string | undefined;
            toast.error(message ? translateError(message) : 'No se pudo reservar la cita');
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

  const isLoading = loadingBarbers || loadingServices;

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <CalendarPlus className="h-5 w-5" />
          Reservar cita
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Selecciona barbero, servicio, fecha y hora para tu reserva.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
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
              Duracion: {selectedService.durationMinutes} minutos.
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

        {/* Panel de disponibilidad — se muestra cuando hay barbero + fecha */}
        {selectedBarberId && selectedDate && (
          <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">
                Disponibilidad del barbero
              </span>
              {loadingAvailability && (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
              )}
            </div>

            {availability && (
              <>
                <p className="text-xs text-muted-foreground">
                  Horario: {availability.workStartTime.slice(0, 5)} &mdash;{' '}
                  {availability.workEndTime.slice(0, 5)}
                </p>
                {availability.occupiedSlots.length === 0 ? (
                  <p className="text-xs text-emerald-600 font-medium">
                    ✓ Disponible todo el día
                  </p>
                ) : (
                  <div className="space-y-1 mt-1">
                    <p className="text-xs text-muted-foreground font-medium">Ocupado en:</p>
                    {availability.occupiedSlots.map((slot, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                            slot.type === 'APPOINTMENT'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-amber-100 text-amber-700',
                          )}
                        >
                          {slot.type === 'APPOINTMENT' ? 'Cita' : 'Bloqueo'}
                        </span>
                        <span className="text-xs text-foreground">
                          {formatTime(slot.startDateTime)} &mdash; {formatTime(slot.endDateTime)}
                        </span>
                        {slot.label && (
                          <span className="text-xs text-muted-foreground truncate">
                            &middot; {slot.label}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {!loadingAvailability && !availability && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <AlertCircle className="h-3.5 w-3.5" />
                No se pudo cargar la disponibilidad
              </div>
            )}
          </div>
        )}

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
              Dentro del horario: {selectedBarber.workStartTime.slice(0, 5)} &mdash;{' '}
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
            placeholder="Informacion adicional sobre tu cita..."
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
            {isPending ? 'Reservando...' : 'Reservar cita'}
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
