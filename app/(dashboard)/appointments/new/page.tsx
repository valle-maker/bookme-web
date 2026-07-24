import { RoleGuard } from '@/components/common/RoleGuard';
import { AppointmentCreateRouter } from '@/features/appointments/components';

export default function NewAppointmentPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN', 'CLIENT']}>
      <AppointmentCreateRouter />
    </RoleGuard>
  );
}
