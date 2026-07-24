import type { Metadata } from 'next';
import { RoleGuard } from '@/components/common/RoleGuard';
import { BarberCreateView } from '@/features/barbers/components';

export const metadata: Metadata = { title: 'Nuevo barbero' };

export default function NewBarberPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <BarberCreateView />
    </RoleGuard>
  );
}
