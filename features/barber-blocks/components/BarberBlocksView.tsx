'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { Clock, Plus, Trash2, Loader2, CalendarOff, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMyBlocks, useCreateBlock, useDeleteBlock } from '../hooks';
import type { BarberBlockRequest } from '../types';

interface BlockFormValues {
  startDateTime: string;
  endDateTime: string;
  reason: string;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('es-CO', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function toLocalDateTimeString(datetimeLocal: string): string {
  // datetime-local gives "2024-01-15T14:00", backend expects "2024-01-15T14:00:00"
  return datetimeLocal.length === 16 ? `${datetimeLocal}:00` : datetimeLocal;
}

function nowPlusMinutes(minutes: number): string {
  const d = new Date(Date.now() + minutes * 60 * 1000);
  return d.toISOString().slice(0, 16);
}

export function BarberBlocksView() {
  const { data: blocks, isLoading } = useMyBlocks();
  const createMutation = useCreateBlock();
  const deleteMutation = useDeleteBlock();
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BlockFormValues>({
    defaultValues: {
      startDateTime: nowPlusMinutes(30),
      endDateTime: nowPlusMinutes(90),
      reason: '',
    },
  });

  const inputClass = (hasError = false) =>
    cn(
      'w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground',
      'focus:outline-none focus:ring-2 focus:ring-primary/30',
      hasError ? 'border-destructive' : 'border-border',
    );

  const onSubmit = (values: BlockFormValues) => {
    if (values.endDateTime <= values.startDateTime) {
      toast.error('La hora de fin debe ser posterior a la hora de inicio');
      return;
    }
    const dto: BarberBlockRequest = {
      startDateTime: toLocalDateTimeString(values.startDateTime),
      endDateTime: toLocalDateTimeString(values.endDateTime),
      reason: values.reason.trim() || undefined,
    };
    createMutation.mutate(dto, {
      onSuccess: () => {
        toast.success('Bloqueo creado');
        reset({ startDateTime: nowPlusMinutes(30), endDateTime: nowPlusMinutes(90), reason: '' });
        setShowForm(false);
      },
      onError: (err) => {
        const msg = isAxiosError(err) ? (err.response?.data?.message as string) : null;
        toast.error(msg ?? 'No se pudo crear el bloqueo');
      },
    });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id, {
      onSuccess: () => { toast.success('Bloqueo eliminado'); setConfirmId(null); },
      onError: () => { toast.error('No se pudo eliminar el bloqueo'); setConfirmId(null); },
    });
  };

  return (
    <div className="max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <CalendarOff className="h-5 w-5" />
            Mis bloqueos de horario
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Bloquea horarios en los que no estás disponible. Los clientes no podrán agendar citas en estos momentos.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
        >
          <Plus className="h-4 w-4" />
          Nuevo bloqueo
        </button>
      </div>

      {/* Formulario nuevo bloqueo */}
      {showForm && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground">Agregar bloqueo</h2>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Inicio</label>
                <input
                  type="datetime-local"
                  {...register('startDateTime', { required: 'Requerido' })}
                  className={inputClass(!!errors.startDateTime)}
                />
                {errors.startDateTime && (
                  <p className="text-xs text-destructive">{errors.startDateTime.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Fin</label>
                <input
                  type="datetime-local"
                  {...register('endDateTime', { required: 'Requerido' })}
                  className={inputClass(!!errors.endDateTime)}
                />
                {errors.endDateTime && (
                  <p className="text-xs text-destructive">{errors.endDateTime.message}</p>
                )}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                Motivo <span className="text-muted-foreground font-normal">(opcional)</span>
              </label>
              <input
                type="text"
                {...register('reason')}
                maxLength={200}
                placeholder="Ej: Almuerzo, descanso, cita médica..."
                className={inputClass()}
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Guardar bloqueo
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de bloqueos */}
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-4 animate-pulse">
              <div className="h-4 bg-muted rounded w-48 mb-2" />
              <div className="h-3 bg-muted rounded w-32" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && blocks?.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium text-foreground">Sin bloqueos activos</p>
          <p className="text-xs text-muted-foreground mt-1">
            Crea un bloqueo para marcar horarios en los que no estás disponible.
          </p>
        </div>
      )}

      {!isLoading && blocks && blocks.length > 0 && (
        <div className="space-y-3">
          {blocks.map((block) => (
            <div
              key={block.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-sm font-medium text-foreground">
                    {formatDateTime(block.startDateTime)} &mdash; {formatDateTime(block.endDateTime)}
                  </span>
                </div>
                {block.reason && (
                  <p className="text-xs text-muted-foreground pl-6">{block.reason}</p>
                )}
              </div>
              <button
                onClick={() => setConfirmId(block.id)}
                className="shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-red-50 transition-colors"
                aria-label="Eliminar bloqueo"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal confirmar eliminación */}
      {confirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => { if (!deleteMutation.isPending) setConfirmId(null); }}
          />
          <div className="relative z-10 w-full max-w-sm mx-4 rounded-xl border border-border bg-card shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Eliminar bloqueo</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Este horario quedará disponible para citas.</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setConfirmId(null)}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(confirmId)}
                disabled={deleteMutation.isPending}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-sm font-medium text-white hover:bg-red-700 transition-colors disabled:opacity-60"
              >
                {deleteMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
