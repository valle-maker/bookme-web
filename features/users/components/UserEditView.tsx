'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { UserForm } from './UserForm';
import { useUser, useUpdateUser } from '@/features/users/hooks';
import { ROUTES } from '@/constants/routes';
import type { UserFormValues } from '@/features/users/schemas';

function extractErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 409) return 'Ya existe un usuario con ese email.';
    if (status === 400) {
      const data = error.response?.data as { message?: string } | undefined;
      if (data?.message) return data.message;
      return 'Los datos enviados no son validos.';
    }
    if (status === 403) return 'No tienes permiso para editar usuarios.';
    if (status === 404) return 'El usuario no fue encontrado.';
  }
  return 'Ocurrio un error. Intenta de nuevo.';
}

function EditSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-5 animate-pulse">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="space-y-1.5">
          <div className="h-4 bg-muted rounded w-24" />
          <div className="h-9 bg-muted rounded w-full" />
        </div>
      ))}
      <div className="h-9 bg-muted rounded w-36 mt-2" />
    </div>
  );
}

interface UserEditViewProps {
  userId: number;
}

export function UserEditView({ userId }: UserEditViewProps) {
  const router = useRouter();
  const { data: user, isLoading, isError, error, refetch } = useUser(userId);
  const mutation = useUpdateUser(userId);

  const handleSubmit = (values: UserFormValues) => {
    mutation.mutate(values, {
      onSuccess: () => {
        toast.success('Usuario actualizado correctamente');
        router.push(ROUTES.users.detail(userId));
      },
    });
  };

  return (
    <div className="max-w-2xl space-y-5">
      <Link
        href={ROUTES.users.detail(userId)}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al detalle
      </Link>

      <div>
        <h1 className="text-xl font-bold text-foreground">Editar usuario</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Modifica los datos del usuario, incluyendo el rol.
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
          <p className="text-sm font-medium text-foreground">No se pudo cargar el usuario</p>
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

      {user && (
        <div className="rounded-xl border border-border bg-card p-6">
          <UserForm
            mode="edit"
            defaultValues={{
              name: user.name,
              lastName: user.lastName,
              email: user.email,
              phone: user.phone,
              role: user.role,
              password: '',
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
