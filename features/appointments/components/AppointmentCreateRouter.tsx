'use client';

import { useAuth } from '@/hooks/useAuth';
import { AppointmentCreateView } from './AppointmentCreateView';
import { AppointmentCreateClientView } from './AppointmentCreateClientView';
import { AppointmentCreateBarberView } from './AppointmentCreateBarberView';

/**
 * Selecciona el formulario de creacion de cita segun el rol autenticado.
 *   ADMIN  → AppointmentCreateView        (elige cliente y barbero)
 *   CLIENT → AppointmentCreateClientView  (identidad resuelta por JWT)
 *   BARBER → AppointmentCreateBarberView  (walk-in; barberId resuelto por JWT)
 */
export function AppointmentCreateRouter() {
  const { user } = useAuth();

  if (user?.role === 'CLIENT') return <AppointmentCreateClientView />;
  if (user?.role === 'BARBER') return <AppointmentCreateBarberView />;
  return <AppointmentCreateView />;
}
