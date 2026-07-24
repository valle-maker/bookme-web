'use client';

import { Menu } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/store/auth.store';
import { cn } from '@/lib/utils';

const ROLE_STYLES: Record<UserRole, string> = {
  ADMIN: 'bg-red-100 text-red-700',
  BARBER: 'bg-blue-100 text-blue-700',
  CLIENT: 'bg-green-100 text-green-700',
};

interface NavbarProps {
  onMenuClick: () => void;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const { user } = useAuth();

  const initial = user?.email?.charAt(0).toUpperCase() ?? 'U';
  const roleStyle = user?.role ? ROLE_STYLES[user.role] : '';

  return (
    <header className="h-14 shrink-0 border-b border-border bg-card px-4 flex items-center justify-between sticky top-0 z-10">
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        aria-label="Abrir menu"
        className="lg:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Spacer on desktop */}
      <div className="hidden lg:block" />

      {/* Right section: role + avatar + email */}
      <div className="flex items-center gap-3">
        {user?.role && (
          <span
            className={cn(
              'hidden sm:inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
              roleStyle,
            )}
          >
            {user.role}
          </span>
        )}
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
            {initial}
          </div>
          <span className="hidden md:block text-sm font-medium text-foreground max-w-[180px] truncate">
            {user?.email}
          </span>
        </div>
      </div>
    </header>
  );
}
