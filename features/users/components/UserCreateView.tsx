'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { UserForm } from './UserForm';
import { useCreateUser } from '@/features/users/hooks';
import { ROUTES } from '@/constants/routes';
import type { UserFormValues } from '@/features/users/schemas';

function extractErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 409) return 'Ya existe un usuario con ese email.';
    if (status === 400) {
      const msg = (error.response?.data as { message?: string })?.message;
      if (msg) return msg;
      return 'Los datos enviados no son validos.';
    }
    if (status === 403) return 'No tienes permiso para crear usuarios.';
  }
  return 'Ocurrio un error. Intenta de nuevo.';
}

export function UserCreateView() {
  const router = useRouter();
  const mutation = useCreateUser();

  const handleSubmit = (values: UserFormValues) => {
    mutation.mutate(values, {
      onSuccess: (created) => {
        toast.success('Usuario creado correctamente');
        router.push(ROUTES.users.detail(created.id));
      },
    });
  };

  return (
    <div className="max-w-2xl space-y-5">
      <Link
        href={ROUTES.users.index}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a Usuarios
      </Link>

      <div>
        <h1 className="text-xl font-bold text-foreground">Nuevo usuario</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Completa el formulario para registrar un nuevo usuario en el sistema.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <UserForm
          mode="create"
          onSubmit={handleSubmit}
          isLoading={mutation.isPending}
          serverError={mutation.isError ? extractErrorMessage(mutation.error) : null}
        />
      </div>
    </div>
  );
}
