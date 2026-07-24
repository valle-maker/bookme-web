'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  isFirst: boolean;
  isLast: boolean;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  isFirst,
  isLast,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between px-1 py-2">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={isFirst}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
          isFirst
            ? 'text-muted-foreground cursor-not-allowed opacity-50'
            : 'text-foreground hover:bg-accent',
        )}
      >
        <ChevronLeft className="h-4 w-4" />
        Anterior
      </button>

      <span className="text-sm text-muted-foreground">
        Pagina{' '}
        <span className="font-semibold text-foreground">{currentPage + 1}</span>
        {' '}de{' '}
        <span className="font-semibold text-foreground">{totalPages}</span>
      </span>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={isLast}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
          isLast
            ? 'text-muted-foreground cursor-not-allowed opacity-50'
            : 'text-foreground hover:bg-accent',
        )}
      >
        Siguiente
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
