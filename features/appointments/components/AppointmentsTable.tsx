import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/constants/routes';
import type { AppointmentResponse, AppointmentStatus } from '@/features/appointments/types';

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
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatAppointmentTime(time: string): string {
  return time.slice(0, 5);
}

interface AppointmentsTableProps {
  appointments: AppointmentResponse[];
  totalElements: number;
}

export function AppointmentsTable({ appointments, totalElements }: AppointmentsTableProps) {
  if (appointments.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center space-y-3">
        <div className="flex justify-center">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
            <SearchX className="h-6 w-6 text-muted-foreground" />
          </div>
        </div>
        <p className="text-sm font-medium text-foreground">Sin resultados</p>
        <p className="text-sm text-muted-foreground">
          Ningun resultado coincide con tu busqueda. Prueba con otro termino.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Cliente</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden md:table-cell">Barbero</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden lg:table-cell">Servicio</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Fecha</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden sm:table-cell">Hora</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Estado</th>
              <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {appointments.map((apt) => (
              <tr key={apt.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium text-foreground">{apt.clientName}</td>
                <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{apt.barberName}</td>
                <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell max-w-[160px] truncate">
                  {apt.serviceName}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatAppointmentDate(apt.appointmentDate)}
                </td>
                <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                  {formatAppointmentTime(apt.startTime)} &ndash; {formatAppointmentTime(apt.endTime)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
                      STATUS_STYLES[apt.status],
                    )}
                  >
                    {STATUS_LABELS[apt.status]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end">
                    <Link
                      href={ROUTES.appointments.detail(apt.id)}
                      className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                    >
                      Ver
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2 border-t border-border bg-muted/20">
        <p className="text-xs text-muted-foreground">
          {totalElements} {totalElements === 1 ? 'cita' : 'citas'} en total
        </p>
      </div>
    </div>
  );
}
