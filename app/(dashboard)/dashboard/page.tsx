import type { Metadata } from 'next';
import { DashboardRouter } from '@/features/dashboard/components';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return <DashboardRouter />;
}
