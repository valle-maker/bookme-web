import type { Metadata } from 'next';
import { RoleGuard } from '@/components/common/RoleGuard';
import { BarbersView } from '@/features/barbers/components';

export const metadata: Metadata = { title: 'Barberos' };

export default function BarbersPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <BarbersView />
    </RoleGuard>
  );
}
