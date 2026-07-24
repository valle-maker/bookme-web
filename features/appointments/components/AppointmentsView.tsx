'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, RefreshCw, Search, Calendar, CalendarDays, Plus } from 'lucide-react';
import { isAxiosError } from 'axios';

import { useRoleAppointments } from '@/features/appointments/hooks';
import { useAuth } from '@/hooks/useAuth';
import { AppointmentsTable } from './AppointmentsTable';
import { AppointmentsTableSkeleton } from './AppointmentsTableSkeleton';
import { Pagination } from '@/components/common/Pagination';
import { ROUTES } from '@/constants/routes';

const ROLE_CONFIG: Record<
  string,
  { title: string; subtitle: string; empty: string }
> = {
  ADMIN: {
    title: 'Citas',
    subtitle: 'Listado global de todas las citas.',
    empty: 'No hay citas registradas en el sistema.',
  },
  BARBER: {
    title: 'Mi agenda',
    subtitle: 'Citas asignadas a tu perfil de barbero.',
    empty: 'No tienes citas programadas por el momento.',
  },
  CLIENT: {
    title: 'Mis citas',
    subtitle: 'Citas reservadas con tu cuenta.',
    empty: 'Aun no tienes citas reservadas.',
  },
};

const FALLBACK_CONFIG = {
  title: 'Citas',
  subtitle: '',
  empty: 'No hay citas para mostrar.',
};

export function AppointmentsView() {
  const { user, isLoading: authLoading } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const isClient = user?.role === 'CLIENT';
  const isBarber = user?.role === 'BARBER';
  const canCreate = isAdmin || isClient || isBarber;

  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');

  const {
    data,
    isLoading: queryLoading,
    isError,
    error,
    refetch,
  } = useRoleAppointments(user?.role, page);

  const isLoading = authLoading || queryLoading;

  const filteredAppointments =
    data?.content.filter((apt) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        apt.clientName.toLowerCase().includes(q) ||
        apt.barberName.toLowerCase().includes(q) ||
        apt.serviceName.toLowerCase().includes(q) ||
        apt.status.toLowerCase().includes(q)
      );
    }) ?? [];

  const errorMessage =
    isAxiosError(error) && error.response?.status === 403
      ? 'No tienes permiso para ver estas citas.'
      : 'No se pudieron cargar las citas. Intenta de nuevo.';

  const config = ROLE_CONFIG[user?.role ?? ''] ?? FALLBACK_CONFIG;
  const hasServerData = !!data && data.content.length > 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">{config.title}</h1>
          {config.subtitle && (
            <p className="text-sm text-muted-foreground mt-0.5">{config.subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {(isAdmin || isBarber) && !authLoading && (
            <Link
              href={ROUTES.appointments.index + '/calendar'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              <CalendarDays className="h-4 w-4" />
              Calendario
            </Link>
          )}
          {canCreate && !authLoading && (
            <Link
              href="/appointments/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
            >
              <Plus className="h-4 w-4" />
              {isClient ? 'Reservar cita' : isBarber ? 'Registrar walk-in' : 'Nueva cita'}
            </Link>
          )}
        </div>
      </div>

      {/* Busqueda local — solo cuando hay datos del servidor */}
      {!isLoading && !isError && hasServerData && (
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por nombre, barbero, servicio o estado..."
            className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      )}

      {/* Skeleton — durante auth hydration o fetch */}
      {isLoading && <AppointmentsTableSkeleton />}

      {/* Error */}
      {!isLoading && isError && (
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
          <div className="flex justify-center">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-foreground">Error al cargar</p>
          <p className="text-sm text-muted-foreground">{errorMessage}</p>
          <button
            onClick={() => void refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="h-4 w-4" />
            Reintentar
          </button>
        </div>
      )}

      {/* Estado vacio — mensaje especifico por rol */}
      {!isLoading && !isError && data && data.content.length === 0 && (
        <div className="rounded-xl border border-border bg-card p-10 text-center space-y-3">
          <div className="flex justify-center">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <Calendar className="h-6 w-6 text-muted-foreground" />
            </div>
          </div>
          <p className="text-sm font-medium text-foreground">{config.empty}</p>
          {isClient && (
            <p className="text-sm text-muted-foreground">
              Usa el boton{' '}
              <span className="font-medium text-foreground">Reservar cita</span>{' '}
              para agendar tu primera cita.
            </p>
          )}
        </div>
      )}

      {/* Tabla con resultados */}
      {!isLoading && !isError && hasServerData && (
        <>
          <AppointmentsTable
            appointments={filteredAppointments}
            totalElements={data.totalElements}
          />
          <Pagination
            currentPage={data.number}
            totalPages={data.totalPages}
            isFirst={data.first}
            isLast={data.last}
            onPageChange={(newPage) => {
              setSearch('');
              setPage(newPage);
            }}
          />
        </>
      )}
    </div>
  );
}
