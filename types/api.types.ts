/**
 * Tipos que reflejan la estructura de respuesta del backend Spring Boot.
 * NO modificar — estos tipos deben mantenerse sincronizados con el backend.
 */

/** Respuesta paginada de Spring Data (Page<T>) */
export interface PageResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      sorted: boolean;
      unsorted: boolean;
      empty: boolean;
    };
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
  first: boolean;
  empty: boolean;
  numberOfElements: number;
  size: number;
  number: number;
}

/** Shape del error devuelto por GlobalExceptionHandler del backend */
export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}

/** Errores de validación de @Valid — mapa campo → mensaje */
export type ValidationErrorResponse = Record<string, string>;

/** Parámetros de paginación para Pageable de Spring */
export interface PageableParams {
  page?: number;
  size?: number;
  sort?: string;
}
