'use client';

import Link from 'next/link';
import { Calendar, AlertCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/constants/routes';
import type { AppointmentResponse, AppointmentStatus } from '@/features/appointments/types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

function formatDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
  });
}

// ─── StatCard ─────────────────────────────────────────────────────────────────

export interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number | undefined;
  isLoading: boolean;
  isError: boolean;
}

export function StatCard({ icon: Icon, label, value, isLoading, isError }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-7 w-7 flex items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
      </div>
      {isLoading ? (
        <div className="h-8 bg-muted rounded w-16 animate-pulse" />
      ) : isError ? (
        <p className="text-2xl font-bold text-muted-foreground">—</p>
      ) : (
        <p className="text-2xl font-bold text-foreground">{value ?? 0}</p>
      )}
    </div>
  );
}

// ─── AppointmentRow ───────────────────────────────────────────────────────────

interface AppointmentRowProps {
  apt: AppointmentResponse;
  /** Línea principal: barberName para CLIENT, clientName para BARBER */
  primaryLine: string;
}

function AppointmentRow({ apt, primaryLine }: AppointmentRowProps) {
  const secondaryLine = `${apt.serviceName} · ${formatDate(apt.appointmentDate)} · ${apt.startTime.slice(0, 5)}`;

  return (
    <Link
      href={ROUTES.appointments.detail(apt.id)}
      className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-muted/40 transition-colors"
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{primaryLine}</p>
        <p className="text-xs text-muted-foreground truncate">{secondaryLine}</p>
      </div>
      <span
        className={cn(
          'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold shrink-0 ml-4',
          STATUS_STYLES[apt.status],
        )}
      >
        {STATUS_LABELS[apt.status]}
      </span>
    </Link>
  );
}

// ─── ScheduledAppointmentList ─────────────────────────────────────────────────

export interface ScheduledAppointmentListProps {
  title: string;
  /** Todos los appointments del page; el componente filtra SCHEDULED internamente */
  appointments: AppointmentResponse[];
  isLoading: boolean;
  isError: boolean;
  emptyMessage: string;
  /** client → primary = barberName; barber → primary = clientName */
  variant: 'client' | 'barber';
}

export function ScheduledAppointmentList({
  title,
  appointments,
  isLoading,
  isError,
  emptyMessage,
  variant,
}: ScheduledAppointmentListProps) {
  const scheduled = appointments.filter((a) => a.status === 'SCHEDULED');
  const getPrimary = (apt: AppointmentResponse) =>
    variant === 'client' ? apt.barberName : apt.clientName;

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <Link
          href={ROUTES.appointments.index}
          className="text-xs text-primary hover:underline"
        >
          Ver todas
        </Link>
      </div>

      {/* Skeleton */}
      {isLoading && (
        <div className="space-y-2 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-12 rounded-lg bg-muted/40 border border-border" />
          ))}
        </div>
      )}

      {/* Error */}
      {!isLoading && isError && (
        <div className="flex flex-col items-center justify-center py-8 gap-2">
          <AlertCircle className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No se pudieron cargar las citas.</p>
        </div>
      )}

      {/* Vacio */}
      {!isLoading && !isError && scheduled.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 gap-2">
          <Calendar className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        </div>
      )}

      {/* Lista */}
      {!isLoading && !isError && scheduled.length > 0 && (
        <div className="divide-y divide-border">
          {scheduled.map((apt) => (
            <AppointmentRow key={apt.id} apt={apt} primaryLine={getPrimary(apt)} />
          ))}
        </div>
      )}
    </div>
  );
}
