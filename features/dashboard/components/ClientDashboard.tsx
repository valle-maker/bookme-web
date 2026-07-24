'use client';

import Link from 'next/link';
import { Calendar, Plus } from 'lucide-react';
import { useMyAppointments } from '@/features/appointments/hooks';
import { ROUTES } from '@/constants/routes';
import { StatCard, ScheduledAppointmentList } from './DashboardShared';

export function ClientDashboard() {
  // Un solo request: totalElements → tarjeta; content → lista proximas
  const q = useMyAppointments({ page: 0, size: 10 }, true);
  const appointments = q.data?.content ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Mi panel</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Resumen de tus citas y actividad reciente.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          icon={Calendar}
          label="Mis citas"
          value={q.data?.totalElements}
          isLoading={q.isLoading}
          isError={q.isError}
        />
        <Link
          href={ROUTES.appointments.new}
          className="rounded-xl border border-dashed border-primary/40 bg-primary/5 p-5 flex flex-col items-center justify-center gap-2 hover:bg-primary/10 transition-colors"
        >
          <Plus className="h-5 w-5 text-primary" />
          <p className="text-sm font-medium text-primary">Reservar cita</p>
        </Link>
      </div>

      <ScheduledAppointmentList
        title="Proximas citas"
        appointments={appointments}
        isLoading={q.isLoading}
        isError={q.isError}
        emptyMessage="No tienes citas proximas programadas."
        variant="client"
      />
    </div>
  );
}
