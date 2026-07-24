import type { Metadata } from 'next';
import { BarberDetailView } from '@/features/barbers/components';

export const metadata: Metadata = { title: 'Detalle de barbero' };

export default async function BarberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BarberDetailView barberId={Number(id)} />;
}
