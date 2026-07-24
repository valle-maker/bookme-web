import type { Metadata } from 'next';
import { RoleGuard } from '@/components/common/RoleGuard';
import { ServicesView } from '@/features/services/components';

export const metadata: Metadata = { title: 'Servicios' };

export default function ServicesPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <ServicesView />
    </RoleGuard>
  );
}
