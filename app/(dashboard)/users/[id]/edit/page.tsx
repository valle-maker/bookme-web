import type { Metadata } from 'next';
import { UserEditView } from '@/features/users/components';

export const metadata: Metadata = { title: 'Editar usuario' };

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UserEditView userId={Number(id)} />;
}
