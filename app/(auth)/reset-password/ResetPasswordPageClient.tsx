'use client';

import { useSearchParams } from 'next/navigation';
import { ResetPasswordForm } from '@/features/auth/components';

export function ResetPasswordPageClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  return <ResetPasswordForm token={token} />;
}
