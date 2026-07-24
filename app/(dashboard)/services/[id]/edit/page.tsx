import type { Metadata } from 'next';
import { RoleGuard } from '@/components/common/RoleGuard';
import { ServiceEditView } from '@/features/services/components';

export const metadata: Metadata = { title: 'Editar servicio' };

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <ServiceEditView serviceId={Number(id)} />
    </RoleGuard>
  );
}
