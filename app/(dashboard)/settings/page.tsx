import type { Metadata } from 'next';
import { SettingsView } from '@/features/settings/components';

export const metadata: Metadata = { title: 'Configuracion' };

export default function SettingsPage() {
  return <SettingsView />;
}
