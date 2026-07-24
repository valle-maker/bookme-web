'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle, RefreshCw } from 'lucide-react';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';

import { useService, useUpdateService } from '@/features/services/hooks';
import { ServiceForm } from './ServiceForm';
import { ROUTES } from '@/constants/routes';
import type { ServiceFormValues } from '@/features/services/schemas';

function extractErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const msg = (error.response?.data as { message?: string })?.message;
    if (status === 400) return msg ?? 'Los datos enviados no son validos.';
    if (status === 403) return 'No tienes permiso para editar servicios.';
    if (status === 404) return 'El servicio no fue encontrado.';
  }
  return 'Ocurrio un error. Intenta de nuevo.';
}

function EditSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-5 animate-pulse">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="space-y-1.5">
          <div className="h-4 bg-muted rounded w-24" />
          <div className="h-9 bg-muted rounded w-full" />
        </div>
      ))}
      <div className="h-9 bg-muted rounded w-36 mt-2" />
    </div>
  );
}

interface ServiceEditViewProps {
  serviceId: number;
}

export function ServiceEditView({ serviceId }: ServiceEditViewProps) {
  const router = useRouter();
  const { data: service, isLoading, isError, error, refetch } = useService(serviceId);
  const mutation = useUpdateService(serviceId);

  const handleSubmit = (values: ServiceFormValues) => {
    mutation.mutate(
      {
        name: values.name,
        description: values.description,
        durationMinutes: values.durationMinutes,
        price: values.price,
      },
      {
        onSuccess: () => {
          toast.success('Servicio actualizado correctamente');
          router.push(ROUTES.services.detail(serviceId));
        },
      },
    );
  };

  return (
    <div className="max-w-2xl space-y-5">
      <Link
        href={ROUTES.services.detail(serviceId)}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al detalle
      </Link>

      <div>
        <h1 className="text-xl font-bold text-foreground">Editar servicio</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Modifica los datos del servicio.
        </p>
      </div>

      {isLoading && <EditSkeleton />}

      {isError && (
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
          <div className="flex justify-center">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-foreground">No se pudo cargar el servicio</p>
          <p className="text-sm text-muted-foreground">{extractErrorMessage(error)}</p>
          <button
            onClick={() => void refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="h-4 w-4" />
            Reintentar
          </button>
        </div>
      )}

      {service && (
        <div className="rounded-xl border border-border bg-card p-6">
          <ServiceForm
            mode="edit"
            defaultValues={{
              name: service.name,
              description: service.description,
              durationMinutes: service.durationMinutes,
              price: service.price,
            }}
            onSubmit={handleSubmit}
            isLoading={mutation.isPending}
            serverError={mutation.isError ? extractErrorMessage(mutation.error) : null}
          />
        </div>
      )}
    </div>
  );
}
