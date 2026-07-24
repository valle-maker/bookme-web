'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';

import { useCreateService } from '@/features/services/hooks';
import { ServiceForm } from './ServiceForm';
import { ROUTES } from '@/constants/routes';
import type { ServiceFormValues } from '@/features/services/schemas';

function extractErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const msg = (error.response?.data as { message?: string })?.message;
    if (status === 400) return msg ?? 'Los datos enviados no son validos.';
    if (status === 403) return 'No tienes permiso para crear servicios.';
  }
  return 'Ocurrio un error. Intenta de nuevo.';
}

export function ServiceCreateView() {
  const router = useRouter();
  const mutation = useCreateService();

  const handleSubmit = (values: ServiceFormValues) => {
    mutation.mutate(
      {
        name: values.name,
        description: values.description,
        durationMinutes: values.durationMinutes,
        price: values.price,
      },
      {
        onSuccess: (created) => {
          toast.success('Servicio creado correctamente');
          router.push(ROUTES.services.detail(created.id));
        },
      },
    );
  };

  return (
    <div className="max-w-2xl space-y-5">
      <Link
        href={ROUTES.services.index}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a Servicios
      </Link>

      <div>
        <h1 className="text-xl font-bold text-foreground">Nuevo servicio</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Agrega un nuevo servicio al catalogo de la barberia.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <ServiceForm
          mode="create"
          onSubmit={handleSubmit}
          isLoading={mutation.isPending}
          serverError={mutation.isError ? extractErrorMessage(mutation.error) : null}
        />
      </div>
    </div>
  );
}
