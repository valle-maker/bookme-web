import type { Metadata } from 'next';
import { RoleGuard } from '@/components/common/RoleGuard';
import { BarberEditView } from '@/features/barbers/components';

export const metadata: Metadata = { title: 'Editar barbero' };

export default async function EditBarberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <BarberEditView barberId={Number(id)} />
    </RoleGuard>
  );
}
