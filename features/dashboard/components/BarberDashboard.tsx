'use client';

import { Calendar } from 'lucide-react';
import { useMySchedule } from '@/features/appointments/hooks';
import { StatCard, ScheduledAppointmentList } from './DashboardShared';

export function BarberDashboard() {
  // Un solo request: totalElements → tarjeta; content → lista proximas
  const q = useMySchedule({ page: 0, size: 10 }, true);
  const appointments = q.data?.content ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Mi agenda</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Resumen de las citas asignadas a tu perfil de barbero.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          icon={Calendar}
          label="Citas en agenda"
          value={q.data?.totalElements}
          isLoading={q.isLoading}
          isError={q.isError}
        />
      </div>

      <ScheduledAppointmentList
        title="Proximas citas programadas"
        appointments={appointments}
        isLoading={q.isLoading}
        isError={q.isError}
        emptyMessage="No tienes citas programadas proximas."
        variant="barber"
      />
    </div>
  );
}
