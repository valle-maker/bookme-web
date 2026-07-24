'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Calendar, AlertCircle, Scissors } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useMySchedule, useAppointmentsByBarber } from '@/features/appointments/hooks';
import { useBarbers } from '@/features/barbers/hooks';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import type { AppointmentResponse, AppointmentStatus } from '@/features/appointments/types';

// ─── Constants ────────────────────────────────────────────────────────────────

const HOUR_START = 8;
const HOUR_END = 20;
const TOTAL_HOURS = HOUR_END - HOUR_START; // 12
const PX_PER_HOUR = 72;
const TOTAL_HEIGHT = TOTAL_HOURS * PX_PER_HOUR; // 864px

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_BLOCK: Record<AppointmentStatus, string> = {
  SCHEDULED: 'bg-blue-100 border-blue-300 text-blue-800',
  COMPLETED: 'bg-green-100 border-green-300 text-green-800',
  CANCELLED: 'bg-zinc-100 border-zinc-300 text-zinc-400',
  NO_SHOW:   'bg-red-100  border-red-300  text-red-700',
};

// ─── Date helpers ─────────────────────────────────────────────────────────────

const DAYS_ES   = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul',
                   'ago', 'sep', 'oct', 'nov', 'dic'];

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0=Dom
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function getWeekDays(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });
}

function toLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toLocalDateTime(date: Date, time: string): string {
  return `${toLocalDate(date)}T${time}`;
}

function addWeeks(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n * 7);
  return d;
}

// ─── Time helpers ─────────────────────────────────────────────────────────────

function timeToMinutes(t: string): number {
  const parts = t.split(':');
  return parseInt(parts[0] ?? '0', 10) * 60 + parseInt(parts[1] ?? '0', 10);
}

function timeToTopPx(t: string): number {
  const offsetMin = timeToMinutes(t) - HOUR_START * 60;
  return Math.max(0, (offsetMin / 60) * PX_PER_HOUR);
}

function timeToHeightPx(start: string, end: string): number {
  const dur = timeToMinutes(end) - timeToMinutes(start);
  return Math.max(22, (dur / 60) * PX_PER_HOUR);
}

function fmtTime(t: string): string {
  const [h = '0', m = '0'] = t.split(':');
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
}

// ─── CalendarGrid ─────────────────────────────────────────────────────────────

interface CalendarGridProps {
  appointments: AppointmentResponse[];
  weekDays: Date[];
}

function CalendarGrid({ appointments, weekDays }: CalendarGridProps) {
  const today = toLocalDate(new Date());

  // Group by date string
  const byDate: Record<string, AppointmentResponse[]> = {};
  for (const apt of appointments) {
    (byDate[apt.appointmentDate] ??= []).push(apt);
  }

  const hourLabels = Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => HOUR_START + i);

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">

      {/* Day header row */}
      <div className="flex border-b border-border" style={{ minWidth: 520 }}>
        <div className="w-14 shrink-0 border-r border-border bg-card" />
        {weekDays.map((day) => {
          const ds = toLocalDate(day);
          const isToday = ds === today;
          return (
            <div
              key={ds}
              className={cn(
                'flex-1 py-2 text-center border-r border-border last:border-r-0',
                isToday && 'bg-primary/5',
              )}
            >
              <p className={cn('text-[11px] font-medium', isToday ? 'text-primary' : 'text-muted-foreground')}>
                {DAYS_ES[day.getDay()]}
              </p>
              <p className={cn('text-sm font-bold', isToday ? 'text-primary' : 'text-foreground')}>
                {day.getDate()} {MONTHS_ES[day.getMonth()]}
              </p>
            </div>
          );
        })}
      </div>

      {/* Time grid */}
      <div className="flex" style={{ minWidth: 520, height: TOTAL_HEIGHT }}>

        {/* Hour labels */}
        <div className="w-14 shrink-0 border-r border-border relative bg-card">
          {hourLabels.map((h) => (
            <span
              key={h}
              className="absolute right-2 text-[10px] text-muted-foreground select-none"
              style={{ top: (h - HOUR_START) * PX_PER_HOUR - 7 }}
            >
              {String(h).padStart(2, '0')}:00
            </span>
          ))}
        </div>

        {/* Day columns */}
        {weekDays.map((day) => {
          const ds = toLocalDate(day);
          const isToday = ds === today;
          const dayApts = byDate[ds] ?? [];

          return (
            <div
              key={ds}
              className={cn(
                'flex-1 relative border-r border-border last:border-r-0',
                isToday && 'bg-primary/[0.025]',
              )}
            >
              {/* Hour lines */}
              {hourLabels.map((h) => (
                <div
                  key={h}
                  className="absolute inset-x-0 border-t border-border/50"
                  style={{ top: (h - HOUR_START) * PX_PER_HOUR }}
                />
              ))}

              {/* Half-hour lines */}
              {Array.from({ length: TOTAL_HOURS }, (_, i) => (
                <div
                  key={i}
                  className="absolute inset-x-0 border-t border-border/20"
                  style={{ top: (i + 0.5) * PX_PER_HOUR }}
                />
              ))}

              {/* Appointment blocks */}
              {dayApts.map((apt) => {
                const top    = timeToTopPx(apt.startTime);
                const height = timeToHeightPx(apt.startTime, apt.endTime);
                if (top >= TOTAL_HEIGHT) return null;
                return (
                  <Link
                    key={apt.id}
                    href={ROUTES.appointments.detail(apt.id)}
                    title={`${apt.clientName} · ${apt.serviceName}\n${fmtTime(apt.startTime)} - ${fmtTime(apt.endTime)}`}
                    className={cn(
                      'absolute inset-x-1 rounded border px-1.5 py-0.5 text-[10px] leading-tight',
                      'overflow-hidden hover:z-10 hover:shadow-md transition-shadow cursor-pointer',
                      STATUS_BLOCK[apt.status],
                    )}
                    style={{ top, height: Math.min(height, TOTAL_HEIGHT - top) }}
                  >
                    <p className="font-semibold truncate">{fmtTime(apt.startTime)}</p>
                    <p className="truncate">{apt.clientName}</p>
                    {height > 46 && (
                      <p className="truncate opacity-70">{apt.serviceName}</p>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── AppointmentCalendarView ──────────────────────────────────────────────────

export function AppointmentCalendarView() {
  const { user } = useAuth();
  const [weekStart, setWeekStart]         = useState(() => getWeekStart(new Date()));
  const [selectedBarberId, setSelectedBarberId] = useState(0);

  const isAdmin  = user?.role === 'ADMIN';
  const isBarber = user?.role === 'BARBER';

  const weekDays = getWeekDays(weekStart);
  const weekEnd  = weekDays[6]!;

  // BARBER — propia agenda (size grande, filtro semanal client-side)
  const myScheduleQ = useMySchedule({ page: 0, size: 200 }, isBarber);

  // ADMIN — lista de barberos + agenda del barbero seleccionado por rango
  const barbersQ    = useBarbers({ page: 0, size: 200 });
  const adminAptQ   = useAppointmentsByBarber(
    {
      barberId: selectedBarberId,
      start:    toLocalDateTime(weekStart, '00:00:00'),
      end:      toLocalDateTime(weekEnd,   '23:59:59'),
      size:     200,
    },
    isAdmin && selectedBarberId > 0,
  );

  // Filtrar agenda del BARBER por semana actual
  const weekSet = new Set(weekDays.map(toLocalDate));
  const barberAppointments = (myScheduleQ.data?.content ?? []).filter(
    (apt) => weekSet.has(apt.appointmentDate),
  );

  const appointments = isBarber
    ? barberAppointments
    : (adminAptQ.data?.content ?? []);

  const isLoading = isBarber
    ? myScheduleQ.isLoading
    : isAdmin && selectedBarberId > 0
      ? adminAptQ.isLoading
      : false;

  const isError = isBarber ? myScheduleQ.isError : adminAptQ.isError;

  const weekLabel = (() => {
    const s = weekDays[0]!;
    const e = weekDays[6]!;
    return `${s.getDate()} ${MONTHS_ES[s.getMonth()]} — ${e.getDate()} ${MONTHS_ES[e.getMonth()]} ${e.getFullYear()}`;
  })();

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-foreground">
            {isBarber ? 'Mi agenda' : 'Agenda por barbero'}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isBarber
              ? 'Vista semanal de tus citas programadas.'
              : 'Selecciona un barbero para ver su agenda semanal.'}
          </p>
        </div>
        <Link
          href={ROUTES.appointments.index}
          className="text-sm text-primary hover:underline shrink-0"
        >
          Ver lista
        </Link>
      </div>

      {/* ADMIN — selector de barbero */}
      {isAdmin && (
        <div className="flex items-center gap-2">
          <Scissors className="h-4 w-4 text-muted-foreground shrink-0" />
          <select
            value={selectedBarberId}
            onChange={(e) => setSelectedBarberId(Number(e.target.value))}
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value={0}>Selecciona un barbero…</option>
            {(barbersQ.data?.content ?? []).map((b) => (
              <option key={b.id} value={b.id}>
                {b.barberName}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Navegación semanal */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setWeekStart((w) => addWeeks(w, -1))}
          className="rounded-lg border border-border bg-card p-2 hover:bg-muted transition-colors"
          aria-label="Semana anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-medium text-foreground min-w-[220px] text-center">
          {weekLabel}
        </span>
        <button
          onClick={() => setWeekStart((w) => addWeeks(w, 1))}
          className="rounded-lg border border-border bg-card p-2 hover:bg-muted transition-colors"
          aria-label="Siguiente semana"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          onClick={() => setWeekStart(getWeekStart(new Date()))}
          className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
        >
          Hoy
        </button>
      </div>

      {/* Skeleton */}
      {isLoading && (
        <div className="rounded-xl border border-border bg-card p-6 animate-pulse space-y-3">
          <div className="h-4 bg-muted rounded w-1/3" />
          <div className="h-72 bg-muted rounded" />
        </div>
      )}

      {/* Error */}
      {!isLoading && isError && (
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
          <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto" />
          <p className="text-sm text-muted-foreground">No se pudo cargar la agenda.</p>
        </div>
      )}

      {/* ADMIN — ningún barbero seleccionado */}
      {isAdmin && selectedBarberId === 0 && (
        <div className="rounded-xl border border-border bg-card p-10 text-center space-y-3">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto">
            <Calendar className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">
            Selecciona un barbero para ver su agenda.
          </p>
        </div>
      )}

      {/* Grilla de calendario */}
      {!isLoading && !isError && (isBarber || (isAdmin && selectedBarberId > 0)) && (
        <CalendarGrid appointments={appointments} weekDays={weekDays} />
      )}

    </div>
  );
}
