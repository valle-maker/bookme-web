import Link from 'next/link';
import { Users, Pencil, UserX } from 'lucide-react';
import type { UserResponse } from '@/features/users/types';
import type { UserRole } from '@/store/auth.store';
import { ROUTES } from '@/constants/routes';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

const ROLE_STYLES: Record<UserRole, string> = {
  ADMIN: 'bg-red-100 text-red-700',
  BARBER: 'bg-blue-100 text-blue-700',
  CLIENT: 'bg-green-100 text-green-700',
};

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Admin',
  BARBER: 'Barbero',
  CLIENT: 'Cliente',
};

interface UsersTableProps {
  users: UserResponse[];
  totalElements: number;
  onDeactivate: (id: number) => void;
}

export function UsersTable({ users, totalElements, onDeactivate }: UsersTableProps) {
  if (users.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-12 text-center space-y-3">
        <div className="flex justify-center">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
            <Users className="h-6 w-6 text-muted-foreground" />
          </div>
        </div>
        <p className="text-sm font-medium text-foreground">Sin resultados</p>
        <p className="text-sm text-muted-foreground">
          No se encontraron usuarios con ese criterio.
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
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Apellido</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Email</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden md:table-cell">Telefono</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Rol</th>
              <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden lg:table-cell">Creacion</th>
              <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium text-foreground">{user.name}</td>
                <td className="px-4 py-3 text-foreground">{user.lastName}</td>
                <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">{user.email}</td>
                <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{user.phone}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
                      ROLE_STYLES[user.role],
                    )}
                  >
                    {ROLE_LABELS[user.role]}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground text-xs hidden lg:table-cell">
                  {formatDate(user.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={ROUTES.users.detail(user.id)}
                      className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                    >
                      Ver
                    </Link>
                    <Link
                      href={ROUTES.users.edit(user.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-muted text-foreground hover:bg-muted/80 transition-colors"
                    >
                      <Pencil className="h-3 w-3" />
                      Editar
                    </Link>
                    <button
                      onClick={() => onDeactivate(user.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                    >
                      <UserX className="h-3 w-3" />
                      Desactivar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2 border-t border-border bg-muted/20">
        <p className="text-xs text-muted-foreground">
          {totalElements} {totalElements === 1 ? 'usuario' : 'usuarios'} en total
        </p>
      </div>
    </div>
  );
}
