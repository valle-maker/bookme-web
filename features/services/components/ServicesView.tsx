'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, RefreshCw, Search, Plus, AlertTriangle, Loader2 } from 'lucide-react';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';

import { useServices, useDeactivateService } from '@/features/services/hooks';
import { useAuth } from '@/hooks/useAuth';
import { ServicesTable } from './ServicesTable';
import { ServicesTableSkeleton } from './ServicesTableSkeleton';
import { Pagination } from '@/components/common/Pagination';
import { ROUTES } from '@/constants/routes';

export function ServicesView() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const { data, isLoading, isError, error, refetch } = useServices({ page, size: 10 });
  const deactivateMutation = useDeactivateService();

  const filteredServices =
    data?.content.filter((s) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    }) ?? [];

  const errorMessage =
    isAxiosError(error) && error.response?.status === 403
      ? 'No tienes permiso para ver esta seccion.'
      : 'No se pudo cargar la lista de servicios. Intenta de nuevo.';

  const handleConfirmDeactivate = () => {
    if (confirmId === null) return;
    const id = confirmId;
    deactivateMutation.mutate(id, {
      onSuccess: () => {
        setConfirmId(null);
        toast.success('Servicio desactivado correctamente');
      },
      onError: (err) => {
        setConfirmId(null);
        const msg =
          isAxiosError(err) && err.response?.status === 400
            ? 'El servicio ya estaba desactivado.'
            : 'No se pudo desactivar el servicio.';
        toast.error(msg);
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Servicios</h1>
          {!isLoading && !isError && data && (
            <p className="text-sm text-muted-foreground mt-0.5">
              {data.totalElements}{' '}
              {data.totalElements === 1 ? 'servicio registrado' : 'servicios registrados'}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              placeholder="Buscar por nombre o descripcion..."
              className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          {isAdmin && (
            <Link
              href={ROUTES.services.new}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
            >
              <Plus className="h-4 w-4" />
              Nuevo
            </Link>
          )}
        </div>
      </div>

      {isLoading && <ServicesTableSkeleton />}

      {isError && (
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
          <div className="flex justify-center">
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-foreground">Error al cargar</p>
          <p className="text-sm text-muted-foreground">{errorMessage}</p>
          <button
            onClick={() => void refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="h-4 w-4" />
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !isError && data && (
        <>
          <ServicesTable
            services={filteredServices}
            totalElements={data.totalElements}
            isAdmin={isAdmin}
            onDeactivate={(id) => setConfirmId(id)}
          />
          <Pagination
            currentPage={data.number}
            totalPages={data.totalPages}
            isFirst={data.first}
            isLast={data.last}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Confirm dialog */}
      {confirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => { if (!deactivateMutation.isPending) setConfirmId(null); }}
          />
          <div className="relative z-10 w-full max-w-sm mx-4 rounded-xl border border-border bg-card shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Desactivar servicio</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Esta accion no puede revertirse desde la aplicacion.</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              El servicio quedara inactivo y no aparecera en el catalogo de reservas.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setConfirmId(null)}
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
