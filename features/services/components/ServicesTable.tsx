import Link from 'next/link';
import { Sparkles, Pencil, UserX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/constants/routes';
import type { ServiceResponse } from '@/features/services/types';

interface ServicesTableProps {
  services: ServiceResponse[];
  totalElements: number;
  isAdmin: boolean;
  onDeactivate: (id: number) => void;
}

export function ServicesTable({ services, totalElements, isAdmin, onDeactivate }: ServicesTableProps) {
  if (services.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-12 text-center space-y-3">
        <div className="flex justify-center">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-muted-foreground" />
          </div>
        </div>
        <p className="text-sm font-medium text-foreground">Sin resultados</p>
        <p className="text-sm text-muted-foreground">
          No se encontraron servicios con ese criterio.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Nombre</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden md:table-cell">Descripcion</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden sm:table-cell">Duracion</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Precio</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Estado</th>
              <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {services.map((service) => (
              <tr key={service.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium text-foreground">{service.name}</td>
                <td className="px-4 py-3 text-muted-foreground max-w-[220px] truncate hidden md:table-cell">
                  {service.description}
                </td>
                <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                  {service.durationMinutes} min
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  ${service.price.toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
                      service.active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-zinc-100 text-zinc-500',
                    )}
                  >
                    {service.active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={ROUTES.services.detail(service.id)}
                      className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                    >
                      Ver
                    </Link>
                    {isAdmin && (
                      <>
                        <Link
                          href={ROUTES.services.edit(service.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-muted text-foreground hover:bg-muted/80 transition-colors"
                        >
                          <Pencil className="h-3 w-3" />
                          Editar
                        </Link>
                        <button
                          onClick={() => onDeactivate(service.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                        >
                          <UserX className="h-3 w-3" />
                          Desactivar
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2 border-t border-border bg-muted/20">
        <p className="text-xs text-muted-foreground">
          {totalElements} {totalElements === 1 ? 'servicio' : 'servicios'} en total
        </p>
      </div>
    </div>
  );
}
