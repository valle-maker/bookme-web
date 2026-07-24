import { useState, useCallback } from 'react';

import type { PageableParams } from '@/types/api.types';

interface PaginationState {
  page: number;
  size: number;
  sort?: string;
}

interface UsePaginationReturn extends PaginationState {
  pageable: PageableParams;
  goToPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  setSize: (size: number) => void;
  setSort: (sort: string) => void;
  resetPagination: () => void;
}

const DEFAULT_PAGE = 0;
const DEFAULT_SIZE = 10;

/**
 * Hook para gestionar estado de paginación compatible con Spring Pageable.
 * Resetea a página 0 al cambiar tamaño o sort.
 */
export function usePagination(initialSize = DEFAULT_SIZE): UsePaginationReturn {
  const [state, setState] = useState<PaginationState>({
    page: DEFAULT_PAGE,
    size: initialSize,
  });

  const goToPage = useCallback((page: number) => {
    setState((prev) => ({ ...prev, page }));
  }, []);

  const nextPage = useCallback(() => {
    setState((prev) => ({ ...prev, page: prev.page + 1 }));
  }, []);

  const prevPage = useCallback(() => {
    setState((prev) => ({ ...prev, page: Math.max(0, prev.page - 1) }));
  }, []);

  const setSize = useCallback((size: number) => {
    setState((prev) => ({ ...prev, size, page: DEFAULT_PAGE }));
  }, []);

  const setSort = useCallback((sort: string) => {
    setState((prev) => ({ ...prev, sort, page: DEFAULT_PAGE }));
  }, []);

  const resetPagination = useCallback(() => {
    setState({ page: DEFAULT_PAGE, size: initialSize });
  }, [initialSize]);

  return {
    ...state,
    pageable: { page: state.page, size: state.size, sort: state.sort },
    goToPage,
    nextPage,
    prevPage,
    setSize,
    setSort,
    resetPagination,
  };
}
