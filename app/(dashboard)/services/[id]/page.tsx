import type { Metadata } from 'next';
import { ServiceDetailView } from '@/features/services/components';

export const metadata: Metadata = { title: 'Detalle de servicio' };

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ServiceDetailView serviceId={Number(id)} />;
}
