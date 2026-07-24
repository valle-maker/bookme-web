'use client';

import Link from 'next/link';
import { Calendar, Users, Scissors, Sparkles, AlertCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAllAppointments } from '@/features/appointments/hooks';
import { useUsers } from '@/features/users/hooks';
import { useBarbers } from '@/features/barbers/hooks';
import { useServices } from '@/features/services/hooks';
import { ROUTES } from '@/constants/routes';
import type { AppointmentResponse, AppointmentStatus } from '@/features/appointments/types';

// ─── Status display ──────────────────────────────────────────────────────────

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

// ─── StatCard ────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number | undefined;
  isLoading: boolean;
  isError: boolean;
}

function StatCard({ icon: Icon, label, value, isLoading, isError }: StatCardProps) {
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

// ─── RecentRow ───────────────────────────────────────────────────────────────

function RecentRow({ apt }: { apt: AppointmentResponse }) {
  return (
    <Link
      href={ROUTES.appointments.detail(apt.id)}
      className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-muted/40 transition-colors"
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{apt.clientName}</p>
        <p className="text-xs text-muted-foreground truncate">
          {apt.barberName} &middot; {apt.serviceName}
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0 ml-4">
        <p className="text-xs text-muted-foreground hidden sm:block">
          {formatDate(apt.appointmentDate)}
        </p>
        <span
          className={cn(
            'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
            STATUS_STYLES[apt.status],
          )}
        >
          {STATUS_LABELS[apt.status]}
        </span>
      </div>
    </Link>
  );
}

// ─── AdminDashboard ──────────────────────────────────────────────────────────

export function AdminDashboard() {
  // Un solo request: totalElements → tarjeta citas; content → lista reciente
  const appointmentsQ = useAllAppointments({ page: 0, size: 5 }, true);
  // size: 1 — solo necesitamos totalElements para los contadores
  const usersQ = useUsers({ page: 0, size: 1 });
  const barbersQ = useBarbers({ page: 0, size: 1 });
  const servicesQ = useServices({ page: 0, size: 1 });

  const recentAppointments = appointmentsQ.data?.content ?? [];
  const hasAppointments = recentAppointments.length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground">Panel de control</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Vista general del sistema: citas, usuarios y metricas del negocio.
        </p>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Calendar}
          label="Total citas"
          value={appointmentsQ.data?.totalElements}
          isLoading={appointmentsQ.isLoading}
          isError={appointmentsQ.isError}
        />
        <StatCard
          icon={Users}
          label="Total usuarios"
          value={usersQ.data?.totalElements}
          isLoading={usersQ.isLoading}
          isError={usersQ.isError}
        />
        <StatCard
          icon={Scissors}
          label="Barberos activos"
          value={barbersQ.data?.totalElements}
          isLoading={barbersQ.isLoading}
          isError={barbersQ.isError}
        />
        <StatCard
          icon={Sparkles}
          label="Servicios activos"
          value={servicesQ.data?.totalElements}
          isLoading={servicesQ.isLoading}
          isError={servicesQ.isError}
        />
      </div>

      {/* Lista de citas recientes */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-semibold text-foreground">Citas recientes</p>
          <Link
            href={ROUTES.appointments.index}
            className="text-xs text-primary hover:underline"
          >
            Ver todas
          </Link>
        </div>

        {/* Skeleton mientras carga */}
        {appointmentsQ.isLoading && (
          <div className="space-y-2 animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-12 rounded-lg bg-muted/40 border border-border"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!appointmentsQ.isLoading && appointmentsQ.isError && (
          <div className="flex flex-col items-center justify-center py-8 gap-2">
            <AlertCircle className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No se pudieron cargar las citas.
            </p>
          </div>
        )}

        {/* Estado vacio */}
        {!appointmentsQ.isLoading && !appointmentsQ.isError && !hasAppointments && (
          <div className="flex flex-col items-center justify-center py-8 gap-2">
            <Calendar className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No hay citas registradas en el sistema.
            </p>
          </div>
        )}

        {/* Lista */}
        {!appointmentsQ.isLoading && !appointmentsQ.isError && hasAppointments && (
          <div className="divide-y divide-border">
            {recentAppointments.map((apt) => (
              <RecentRow key={apt.id} apt={apt} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
