'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  UserX, AlertCircle, RefreshCw, User, Scissors,
  Sparkles, Calendar, Clock, Hash, FileText, AlertTriangle, Loader2,
} from 'lucide-react';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';

import { useAppointment, useCancelAppointment, useMarkNoShow } from '@/features/appointments/hooks';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';
import { formatDateTime } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { AppointmentStatus } from '@/features/appointments/types';

const CANCEL_ERROR_MAP: Record<string, string> = {
  'Appointment not found': 'La cita no fue encontrada.',
  'Appointment is already cancelled': 'Esta cita ya estaba cancelada.',
  'Only scheduled appointments can be cancelled': 'Solo se pueden cancelar citas programadas.',
  'Cannot cancel less than 1 hour before the appointment':
    'No es posible cancelar con menos de 1 hora de antelacion.',
  'You can only cancel your own appointments': 'Solo puedes cancelar tus propias citas.',
};

function translateCancelError(message: string): string {
  return CANCEL_ERROR_MAP[message] ?? 'No se pudo cancelar la cita.';
}

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  SCHEDULED: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-zinc-100 text-zinc-500',
  NO_SHOW: 'bg-red-100 text-red-600',
};

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  SCHEDULED: 'Programada',
  COMPLETED: 'Completada',
  CANCELLED: 'Cancelada',
  NO_SHOW: 'No asistio',
};

function formatAppointmentDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatAppointmentTime(time: string): string {
  return time.slice(0, 5);
}

function DetailSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-5 bg-muted rounded w-48" />
          <div className="h-4 bg-muted rounded w-24" />
        </div>
      </div>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-3 border-b border-border last:border-0">
          <div className="h-8 w-8 rounded-lg bg-muted" />
          <div className="space-y-1.5">
            <div className="h-3 bg-muted rounded w-16" />
            <div className="h-4 bg-muted rounded w-40" />
          </div>
        </div>
      ))}
    </div>
  );
}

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

interface AppointmentDetailViewProps {
  appointmentId: number;
}

export function AppointmentDetailView({ appointmentId }: AppointmentDetailViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const isClient = user?.role === 'CLIENT';
  const isBarber = user?.role === 'BARBER';

  const { data: appointment, isLoading, isError, error, refetch } = useAppointment(appointmentId);
  const cancelMutation = useCancelAppointment();
  const noShowMutation = useMarkNoShow();
  const [showConfirm, setShowConfirm] = useState(false);

  const is404 = isAxiosError(error) && error.response?.status === 404;
  const errorMessage = is404
    ? 'Esta cita no existe.'
    : 'No se pudo cargar la informacion de la cita.';

  const canCancel = (() => {
    if (!appointment || appointment.status !== 'SCHEDULED') return false;
    if (!isAdmin && !isClient) return false;
    const start = new Date(`${appointment.appointmentDate}T${appointment.startTime}`);
    return start > new Date(Date.now() + 60 * 60 * 1000);
  })();

  const canMarkNoShow =
    !!appointment &&
    appointment.status === 'SCHEDULED' &&
    (isAdmin || isBarber) &&
    new Date(`${appointment.appointmentDate}T${appointment.startTime}`) <= new Date();

  const handleNoShow = () => {
    noShowMutation.mutate(appointmentId, {
      onSuccess: () => toast.success('Cita marcada como no presentado'),
      onError: (err) => {
        const raw = isAxiosError(err)
          ? (err.response?.data as { message?: string })?.message
          : undefined;
        toast.error(raw ?? 'No se pudo marcar la cita.');
      },
    });
  };

  const handleConfirmCancel = () => {
    cancelMutation.mutate(appointmentId, {
      onSuccess: () => {
        toast.success('Cita cancelada correctamente');
        router.push(ROUTES.appointments.index);
      },
      onError: (err) => {
        setShowConfirm(false);
        const raw = isAxiosError(err)
          ? (err.response?.data as { message?: string })?.message
          : undefined;
        toast.error(raw ? translateCancelError(raw) : 'No se pudo cancelar la cita.');
      },
    });
  };

  return (
    <div className="max-w-2xl space-y-4">
      <Link
        href={ROUTES.appointments.index}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a Citas
      </Link>

      {isLoading && <DetailSkeleton />}

      {isError && (
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
          <div className="flex justify-center">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-foreground">Error</p>
          <p className="text-sm text-muted-foreground">{errorMessage}</p>
          {!is404 && (
            <button
              onClick={() => void refetch()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <RefreshCw className="h-4 w-4" />
              Reintentar
            </button>
          )}
        </div>
      )}

      {appointment && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="p-6 border-b border-border bg-muted/20">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-lg font-bold text-foreground">
                  Cita #{appointment.id}
                </h1>
                <span
                  className={cn(
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold mt-1',
                    STATUS_STYLES[appointment.status],
                  )}
                >
                  {STATUS_LABELS[appointment.status]}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {canMarkNoShow && (
                  <button
                    onClick={handleNoShow}
                    disabled={noShowMutation.isPending}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-orange-50 text-sm font-medium text-orange-600 hover:bg-orange-100 transition-colors border border-orange-200 shrink-0 disabled:opacity-60"
                  >
                    <UserX className="h-4 w-4" />
                    No se presentó
                  </button>
                )}
                {canCancel && (
                  <button
                    onClick={() => setShowConfirm(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors border border-red-200 shrink-0"
                  >
                    Cancelar cita
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="p-6">
            <DetailRow icon={User} label="Cliente" value={appointment.clientName} />
            <DetailRow icon={Scissors} label="Barbero" value={appointment.barberName} />
            <DetailRow icon={Sparkles} label="Servicio" value={appointment.serviceName} />
            <DetailRow
              icon={Calendar}
              label="Fecha"
              value={formatAppointmentDate(appointment.appointmentDate)}
            />
            <DetailRow
              icon={Clock}
              label="Horario"
              value={`${formatAppointmentTime(appointment.startTime)} - ${formatAppointmentTime(appointment.endTime)}`}
            />
            {appointment.notes && (
              <DetailRow icon={FileText} label="Notas" value={appointment.notes} />
            )}
            <DetailRow icon={Hash} label="ID de cita" value={String(appointment.id)} />
            <DetailRow
              icon={Calendar}
              label="Creada el"
              value={formatDateTime(appointment.createdAt)}
            />
          </div>
        </div>
      )}

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => { if (!cancelMutation.isPending) setShowConfirm(false); }}
          />
          <div className="relative z-10 w-full max-w-sm mx-4 rounded-xl border border-border bg-card shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Cancelar cita</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Esta accion no puede revertirse.
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              La cita #{appointment?.id} quedara cancelada. El horario quedara libre para nuevas reservas.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={cancelMutation.isPending}
                className="px-4 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-60"
              >
                Volver
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={cancelMutation.isPending}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-sm font-medium text-white hover:bg-red-700 transition-colors disabled:opacity-60"
              >
                {cancelMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Cancelar cita
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
