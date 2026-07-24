'use client';

import Link from 'next/link';
import {
  Users,
  Scissors,
  Sparkles,
  Calendar,
  UserCircle,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';
import { useUsers } from '@/features/users/hooks';
import { useBarbers } from '@/features/barbers/hooks';
import { useServices } from '@/features/services/hooks';
import { useAllAppointments } from '@/features/appointments/hooks';
import { ROUTES } from '@/constants/routes';

// ─── StatCard ────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number | undefined;
  isLoading: boolean;
  isError: boolean;
  href: string;
}

function StatCard({ icon: Icon, label, value, isLoading, isError, href }: StatCardProps) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-border bg-card p-5 hover:border-primary/40 hover:shadow-sm transition-all"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="h-7 w-7 flex items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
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
    </Link>
  );
}

// ─── ActionCard ──────────────────────────────────────────────────────────────

interface ActionCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  cta: string;
}

function ActionCard({ icon: Icon, title, description, href, cta }: ActionCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 flex items-center justify-center rounded-lg bg-primary/10 shrink-0">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 self-start rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
      >
        {cta}
        <ChevronRight className="h-3 w-3" />
      </Link>
    </div>
  );
}

// ─── SettingsView ─────────────────────────────────────────────────────────────

export function SettingsView() {
  // size: 1 — solo necesitamos totalElements para cada contador
  const usersQ     = useUsers({ page: 0, size: 1 });
  const barbersQ   = useBarbers({ page: 0, size: 1 });
  const servicesQ  = useServices({ page: 0, size: 1 });
  const appointmentsQ = useAllAppointments({ page: 0, size: 1 }, true);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground">Configuracion del sistema</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Panel de administracion: resumen en tiempo real y accesos directos a las areas de gestion.
        </p>
      </div>

      {/* Resumen del negocio */}
      <section className="space-y-3">
        <p className="text-sm font-semibold text-foreground">Resumen del negocio</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Users}
            label="Usuarios activos"
            value={usersQ.data?.totalElements}
            isLoading={usersQ.isLoading}
            isError={usersQ.isError}
            href={ROUTES.users.index}
          />
          <StatCard
            icon={Scissors}
            label="Barberos activos"
            value={barbersQ.data?.totalElements}
            isLoading={barbersQ.isLoading}
            isError={barbersQ.isError}
            href={ROUTES.barbers.index}
          />
          <StatCard
            icon={Sparkles}
            label="Servicios activos"
            value={servicesQ.data?.totalElements}
            isLoading={servicesQ.isLoading}
            isError={servicesQ.isError}
            href={ROUTES.services.index}
          />
          <StatCard
            icon={Calendar}
            label="Total de citas"
            value={appointmentsQ.data?.totalElements}
            isLoading={appointmentsQ.isLoading}
            isError={appointmentsQ.isError}
            href={ROUTES.appointments.index}
          />
        </div>
      </section>

      {/* Gestion rapida */}
      <section className="space-y-3">
        <p className="text-sm font-semibold text-foreground">Areas de gestion</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ActionCard
            icon={Users}
            title="Usuarios"
            description="Crea, edita y desactiva cuentas de clientes, barberos y administradores."
            href={ROUTES.users.index}
            cta="Ir a usuarios"
          />
          <ActionCard
            icon={Scissors}
            title="Barberos"
            description="Gestiona el equipo de barberos: perfiles, especialidades y estado activo."
            href={ROUTES.barbers.index}
            cta="Ir a barberos"
          />
          <ActionCard
            icon={Sparkles}
            title="Servicios"
            description="Administra el catalogo: nombre, precio, duracion y disponibilidad de cada servicio."
            href={ROUTES.services.index}
            cta="Ir a servicios"
          />
          <ActionCard
            icon={Calendar}
            title="Citas"
            description="Consulta el historial completo de citas, filtra por estado y gestiona cancelaciones."
            href={ROUTES.appointments.index}
            cta="Ir a citas"
          />
        </div>
      </section>

      {/* Cuenta del administrador */}
      <section className="space-y-3">
        <p className="text-sm font-semibold text-foreground">Tu cuenta</p>
        <div className="rounded-xl border border-border bg-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 flex items-center justify-center rounded-lg bg-primary/10 shrink-0">
              <UserCircle className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Perfil y seguridad</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Actualiza tu informacion personal y cambia tu contrasena.
              </p>
            </div>
          </div>
          <Link
            href={ROUTES.profile}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors shrink-0"
          >
            Ir al perfil
            <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </section>
    </div>
  );
}
