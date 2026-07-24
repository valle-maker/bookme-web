'use client';

import { useAuth } from '@/hooks/useAuth';
import { AdminDashboard } from './AdminDashboard';
import { ClientDashboard } from './ClientDashboard';
import { BarberDashboard } from './BarberDashboard';

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-6 bg-muted rounded w-52" />
        <div className="h-4 bg-muted rounded w-80" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="h-64 rounded-xl bg-muted" />
    </div>
  );
}

/**
 * Selecciona el dashboard correcto segun el rol autenticado.
 *   ADMIN  → AdminDashboard
 *   CLIENT → ClientDashboard
 *   BARBER → BarberDashboard
 */
export function DashboardRouter() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <DashboardSkeleton />;
  if (user?.role === 'ADMIN') return <AdminDashboard />;
  if (user?.role === 'CLIENT') return <ClientDashboard />;
  if (user?.role === 'BARBER') return <BarberDashboard />;

  return null;
}
