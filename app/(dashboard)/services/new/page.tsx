import type { Metadata } from 'next';
import { RoleGuard } from '@/components/common/RoleGuard';
import { ServiceCreateView } from '@/features/services/components';

export const metadata: Metadata = { title: 'Nuevo servicio' };

export default function NewServicePage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <ServiceCreateView />
    </RoleGuard>
  );
}
