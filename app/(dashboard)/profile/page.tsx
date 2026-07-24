import type { Metadata } from 'next';
import { ProfileView } from '@/features/profile/components';

export const metadata: Metadata = { title: 'Mi perfil' };

export default function ProfilePage() {
  return <ProfileView />;
}
