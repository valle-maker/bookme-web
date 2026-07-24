import type { Metadata } from 'next';
import { AppointmentCalendarView } from '@/features/appointments/components';

export const metadata: Metadata = { title: 'Calendario de citas' };

export default function AppointmentCalendarPage() {
  return <AppointmentCalendarView />;
}
