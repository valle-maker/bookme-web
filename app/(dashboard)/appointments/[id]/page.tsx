import { AppointmentDetailView } from '@/features/appointments/components';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AppointmentDetailPage({ params }: Props) {
  const { id } = await params;
  return <AppointmentDetailView appointmentId={Number(id)} />;
}
