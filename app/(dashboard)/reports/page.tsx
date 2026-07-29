import type { Metadata } from 'next';
import { ReportsView } from '@/features/reports/components';

export const metadata: Metadata = { title: 'Reportes' };

export default function ReportsPage() {
  return <ReportsView />;
}
