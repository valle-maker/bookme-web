'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Scissors,
  Sparkles,
  Calendar,
  User,
  BarChart2,
  Settings,
  LogOut,
  X,
  CalendarOff,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';
import type { UserRole } from '@/store/auth.store';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: ROUTES.dashboard, icon: LayoutDashboard, roles: ['ADMIN', 'BARBER', 'CLIENT'] },
  { label: 'Usuarios', href: ROUTES.users.index, icon: Users, roles: ['ADMIN'] },
  { label: 'Barberos', href: ROUTES.barbers.index, icon: Scissors, roles: ['ADMIN'] },
  { label: 'Servicios', href: ROUTES.services.index, icon: Sparkles, roles: ['ADMIN'] },
  { label: 'Citas', href: ROUTES.appointments.index, icon: Calendar, roles: ['ADMIN', 'BARBER', 'CLIENT'] },
  { label: 'Mis bloqueos', href: ROUTES.myBlocks, icon: CalendarOff, roles: ['BARBER'] },
  { label: 'Perfil', href: ROUTES.profile, icon: User, roles: ['ADMIN', 'BARBER', 'CLIENT'] },
  { label: 'Reportes',       href: ROUTES.reports,  icon: BarChart2, roles: ['ADMIN'] },
  { label: 'Configuracion', href: ROUTES.settings, icon: Settings, roles: ['ADMIN'] },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const userRole = user?.role;
  const visibleItems = NAV_ITEMS.filter(
    (item) => !userRole || item.roles.includes(userRole),
  );

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 w-64 bg-card border-r border-border flex flex-col transition-transform duration-200 ease-in-out',
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-border shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xs">
            BM
          </div>
          <span className="font-semibold text-sm text-foreground">BookMe</span>
        </div>
        <button
          onClick={onClose}
          aria-label="Cerrar menu"
          className="lg:hidden p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {visibleItems.map(({ label, href, icon: Icon }) => {
          const isActive =
            pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User + logout */}
      <div className="border-t border-border p-3 space-y-0.5 shrink-0">
        <div className="px-3 py-2">
          <p className="text-xs font-medium text-foreground truncate">
            {user?.email ?? 'Usuario'}
          </p>
          <p className="text-xs text-muted-foreground">{user?.role}</p>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Cerrar sesion
        </button>
      </div>
    </aside>
  );
}
