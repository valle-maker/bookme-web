'use client';

import { useMemo, useState } from 'react';
import { TrendingUp, Calendar, Users, DollarSign, AlertCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAllAppointments } from '@/features/appointments/hooks';
import type { AppointmentResponse, AppointmentStatus } from '@/features/appointments/types';
import { cn } from '@/lib/utils';

// ─── Periodo selector ─────────────────────────────────────────────────────────

type Period = '7d' | '30d' | '90d' | 'all';

const PERIOD_LABELS: Record<Period, string> = {
  '7d':  'Últimos 7 días',
  '30d': 'Último mes',
  '90d': 'Últimos 3 meses',
  'all': 'Todo el tiempo',
};

function periodStart(period: Period): Date | null {
  if (period === 'all') return null;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
  d.setDate(d.getDate() - days);
  return d;
}

// ─── StatCard ─────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
}

function StatCard({ icon: Icon, label, value, sub, color = 'text-primary' }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-7 w-7 flex items-center justify-center rounded-lg bg-primary/10">
          <Icon className={cn('h-4 w-4', color)} />
        </div>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

// ─── BarRow ───────────────────────────────────────────────────────────────────

interface BarRowProps {
  label: string;
  count: number;
  max: number;
  extra?: string;
}

function BarRow({ label, count, max, extra }: BarRowProps) {
  const pct = max > 0 ? (count / max) * 100 : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-foreground font-medium truncate max-w-[60%]">{label}</span>
        <span className="text-muted-foreground shrink-0">
          {count} cita{count !== 1 ? 's' : ''}{extra ? ` · ${extra}` : ''}
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtCurrency(n: number): string {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
}

const STATUS_LABEL: Record<AppointmentStatus, string> = {
  SCHEDULED: 'Programadas',
  COMPLETED: 'Completadas',
  CANCELLED: 'Canceladas',
  NO_SHOW:   'No asistieron',
};

const STATUS_COLOR: Record<AppointmentStatus, string> = {
  SCHEDULED: 'bg-blue-500',
  COMPLETED: 'bg-green-500',
  CANCELLED: 'bg-zinc-400',
  NO_SHOW:   'bg-red-400',
};

// ─── ReportsView ──────────────────────────────────────────────────────────────

export function ReportsView() {
  const [period, setPeriod] = useState<Period>('30d');

  // Cargamos hasta 500 citas — suficiente para una barbería pequeña/mediana
  const { data, isLoading, isError } = useAllAppointments({ page: 0, size: 500 }, true);

  const appointments = useMemo<AppointmentResponse[]>(() => {
    if (!data) return [];
    const from = periodStart(period);
    if (!from) return data.content;
    return data.content.filter((a) => new Date(a.appointmentDate) >= from);
  }, [data, period]);

  // ── Métricas ────────────────────────────────────────────────────────────────

  const stats = useMemo(() => {
    const total     = appointments.length;
    const completed = appointments.filter((a) => a.status === 'COMPLETED').length;
    const cancelled = appointments.filter((a) => a.status === 'CANCELLED').length;
    const noShow    = appointments.filter((a) => a.status === 'NO_SHOW').length;
    const revenue   = appointments
      .filter((a) => a.status === 'COMPLETED')
      .reduce((sum, a) => sum + (a.price ?? 0), 0);

    // Citas por barbero
    const byBarber: Record<string, number> = {};
    for (const a of appointments) {
      byBarber[a.barberName] = (byBarber[a.barberName] ?? 0) + 1;
    }

    // Servicios más pedidos
    const byService: Record<string, number> = {};
    for (const a of appointments) {
      byService[a.serviceName] = (byService[a.serviceName] ?? 0) + 1;
    }

    // Status distribution
    const byStatus: Partial<Record<AppointmentStatus, number>> = {
      SCHEDULED: appointments.filter((a) => a.status === 'SCHEDULED').length,
      COMPLETED: completed,
      CANCELLED: cancelled,
      NO_SHOW:   noShow,
    };

    const barberEntries = Object.entries(byBarber).sort((a, b) => b[1] - a[1]);
    const serviceEntries = Object.entries(byService).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxBarber  = barberEntries[0]?.[1] ?? 1;
    const maxService = serviceEntries[0]?.[1] ?? 1;

    return { total, completed, cancelled, noShow, revenue, byBarber: barberEntries, byService: serviceEntries, maxBarber, maxService, byStatus };
  }, [appointments]);

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-foreground">Reportes</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Métricas del negocio basadas en el historial de citas.
          </p>
        </div>

        {/* Selector de período */}
        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
          {(Object.keys(PERIOD_LABELS) as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                period === p
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {PERIOD_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl border border-border bg-card" />
          ))}
        </div>
      )}

      {/* Error */}
      {!isLoading && isError && (
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-2">
          <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">No se pudieron cargar los datos.</p>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={Calendar}   label="Total citas"         value={stats.total} />
            <StatCard icon={TrendingUp} label="Completadas"          value={stats.completed}
              sub={stats.total > 0 ? `${Math.round((stats.completed / stats.total) * 100)}% del total` : undefined}
              color="text-green-600" />
            <StatCard icon={Users}      label="Canceladas / No show" value={stats.cancelled + stats.noShow}
              sub={`${stats.cancelled} cancel. · ${stats.noShow} no show`}
              color="text-red-500" />
            <StatCard icon={DollarSign} label="Ingresos estimados"   value={fmtCurrency(stats.revenue)}
              sub="Solo citas completadas"
              color="text-emerald-600" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

            {/* Distribución por estado */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-4">
              <p className="text-sm font-semibold text-foreground">Estado de las citas</p>
              {(Object.entries(stats.byStatus) as [AppointmentStatus, number][])
                .filter(([, v]) => v > 0)
                .map(([status, count]) => (
                  <div key={status} className="flex items-center gap-3">
                    <div className={cn('h-2.5 w-2.5 rounded-full shrink-0', STATUS_COLOR[status])} />
                    <span className="text-sm text-foreground flex-1">{STATUS_LABEL[status]}</span>
                    <span className="text-sm font-semibold text-foreground">{count}</span>
                    <span className="text-xs text-muted-foreground w-10 text-right">
                      {stats.total > 0 ? `${Math.round((count / stats.total) * 100)}%` : '—'}
                    </span>
                  </div>
                ))}
              {stats.total === 0 && (
                <p className="text-sm text-muted-foreground">Sin citas en este período.</p>
              )}
            </div>

            {/* Citas por barbero */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-4">
              <p className="text-sm font-semibold text-foreground">Citas por barbero</p>
              {stats.byBarber.length > 0 ? (
                <div className="space-y-3">
                  {stats.byBarber.map(([name, count]) => (
                    <BarRow key={name} label={name} count={count} max={stats.maxBarber} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Sin datos en este período.</p>
              )}
            </div>

            {/* Servicios más pedidos */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-4 lg:col-span-2">
              <p className="text-sm font-semibold text-foreground">Servicios más pedidos</p>
              {stats.byService.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {stats.byService.map(([name, count]) => (
                    <BarRow key={name} label={name} count={count} max={stats.maxService} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Sin datos en este período.</p>
              )}
            </div>

          </div>
        </>
      )}

    </div>
  );
}
