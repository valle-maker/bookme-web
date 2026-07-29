'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, AlertCircle, RefreshCw, Mail, Phone,
  Calendar, Hash, ShieldCheck, Pencil, UserX, UserCheck, AlertTriangle, Loader2,
} from 'lucide-react';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';

import { useUser, useDeactivateUser, useActivateUser } from '@/features/users/hooks';
import { ROUTES } from '@/constants/routes';
import { formatDateTime, getFullName, getInitials } from '@/lib/utils';
import type { UserRole } from '@/store/auth.store';
import { cn } from '@/lib/utils';

const ROLE_STYLES: Record<UserRole, string> = {
  ADMIN: 'bg-red-100 text-red-700',
  BARBER: 'bg-blue-100 text-blue-700',
  CLIENT: 'bg-green-100 text-green-700',
};

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrador',
  BARBER: 'Barbero',
  CLIENT: 'Cliente',
};

interface DetailRowProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}

function DetailRow({ icon: Icon, label, value }: DetailRowProps) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
      <div className="h-8 w-8 shrink-0 flex items-center justify-center rounded-lg bg-muted">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-card p-6 space-y-4 animate-pulse">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-muted" />
          <div className="space-y-2">
            <div className="h-5 bg-muted rounded w-40" />
            <div className="h-4 bg-muted rounded w-24" />
          </div>
        </div>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 py-3 border-b border-border last:border-0">
            <div className="h-8 w-8 rounded-lg bg-muted" />
            <div className="space-y-1.5">
              <div className="h-3 bg-muted rounded w-16" />
              <div className="h-4 bg-muted rounded w-48" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface UserDetailViewProps {
  userId: number;
}

export function UserDetailView({ userId }: UserDetailViewProps) {
  const router = useRouter();
  const { data: user, isLoading, isError, error, refetch } = useUser(userId);
  const deactivateMutation = useDeactivateUser();
  const activateMutation = useActivateUser();
  const [showConfirm, setShowConfirm] = useState(false);

  const is404 = isAxiosError(error) && error.response?.status === 404;
  const errorMessage = is404
    ? 'Este usuario no existe.'
    : 'No se pudo cargar la informacion del usuario.';

  const handleConfirmDeactivate = () => {
    deactivateMutation.mutate(userId, {
      onSuccess: () => {
        toast.success('Usuario desactivado');
        router.push(ROUTES.users.index);
      },
      onError: (err) => {
        setShowConfirm(false);
        const msg =
          isAxiosError(err) && err.response?.status === 400
            ? 'El usuario ya estaba desactivado.'
            : 'No se pudo desactivar el usuario.';
        toast.error(msg);
      },
    });
  };

  const handleActivate = () => {
    activateMutation.mutate(userId, {
      onSuccess: () => {
        toast.success('Usuario reactivado correctamente');
        void refetch();
      },
      onError: () => toast.error('No se pudo reactivar el usuario.'),
    });
  };

  return (
    <div className="max-w-2xl space-y-4">
      <Link
        href={ROUTES.users.index}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a Usuarios
      </Link>

      {isLoading && <DetailSkeleton />}

      {isError && (
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
          <div className="flex justify-center">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-foreground">Error</p>
          <p className="text-sm text-muted-foreground">{errorMessage}</p>
          {!is404 && (
            <button
              onClick={() => void refetch()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <RefreshCw className="h-4 w-4" />
              Reintentar
            </button>
          )}
        </div>
      )}

      {user && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b border-border bg-muted/20">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={cn(
                  'h-16 w-16 shrink-0 flex items-center justify-center rounded-full text-xl font-bold',
                  user.active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                )}>
                  {getInitials(getFullName(user))}
                </div>
                <div>
                  <h1 className="text-lg font-bold text-foreground">{getFullName(user)}</h1>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={cn(
                      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
                      ROLE_STYLES[user.role],
                    )}>
                      {ROLE_LABELS[user.role]}
                    </span>
                    <span className={cn(
                      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
                      user.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500',
                    )}>
                      {user.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={ROUTES.users.edit(user.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <Pencil className="h-4 w-4" />
                  Editar
                </Link>

                {user.active ? (
                  <button
                    onClick={() => setShowConfirm(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors border border-red-200"
                  >
                    <UserX className="h-4 w-4" />
                    Desactivar
                  </button>
                ) : (
                  <button
                    onClick={handleActivate}
                    disabled={activateMutation.isPending}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 text-sm font-medium text-emerald-700 hover:bg-emerald-100 transition-colors border border-emerald-200 disabled:opacity-60"
                  >
                    {activateMutation.isPending
                      ? <Loader2 className="h-4 w-4 animate-spin" />
                      : <UserCheck className="h-4 w-4" />
                    }
                    Habilitar
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="p-6">
            <DetailRow icon={Mail} label="Email" value={user.email} />
            <DetailRow icon={Phone} label="Telefono" value={user.phone} />
            <DetailRow icon={ShieldCheck} label="Rol" value={ROLE_LABELS[user.role]} />
            <DetailRow icon={Hash} label="ID de usuario" value={String(user.id)} />
            <DetailRow icon={Calendar} label="Fecha de registro" value={formatDateTime(user.createdAt)} />
          </div>
        </div>
      )}

      {/* Confirm deactivate dialog */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => { if (!deactivateMutation.isPending) setShowConfirm(false); }}
          />
          <div className="relative z-10 w-full max-w-sm mx-4 rounded-xl border border-border bg-card shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Desactivar usuario</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Puedes volver a habilitarlo después desde el perfil del usuario.
                </p>
              </div>
            </div>
            {user && (
              <p className="text-sm text-muted-foreground">
                Vas a desactivar a <span className="font-medium text-foreground">{getFullName(user)}</span>. El usuario no podrá iniciar sesión hasta que lo reactives.
              </p>
            )}
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={deactivateMutation.isPending}
                className="px-4 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDeactivate}
                disabled={deactivateMutation.isPending}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-sm font-medium text-white hover:bg-red-700 transition-colors disabled:opacity-60"
              >
                {deactivateMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Desactivar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
