import type { Metadata } from 'next';
import { UserCreateView } from '@/features/users/components';

export const metadata: Metadata = { title: 'Nuevo usuario' };

export default function NewUserPage() {
  return <UserCreateView />;
}
