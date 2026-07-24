import { QueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

/**
 * Crea una nueva instancia de QueryClient con la configuración estándar de BookMe.
 *
 * Se usa el patrón factory para que Next.js App Router no comparta
 * la misma instancia entre requests de servidor distintos.
 */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Datos frescos por 30 segundos
        staleTime: 30 * 1000,
        // Mantener en caché por 5 minutos tras desmontar
        gcTime: 5 * 60 * 1000,
        // No reintentar en errores 4xx — son errores del cliente
        retry: (failureCount, error) => {
          if (error instanceof AxiosError && error.response) {
            const status = error.response.status;
            if (status >= 400 && status < 500) return false;
          }
          return failureCount < 2;
        },
        // Refetch al recuperar foco solo en producción
        refetchOnWindowFocus: process.env.NODE_ENV === 'production',
      },
      mutations: {
        retry: false,
      },
    },
  });
}

// Singleton para el browser — se crea una sola vez por sesión
let browserQueryClient: QueryClient | undefined;

export function getQueryClient(): QueryClient {
  if (typeof window === 'undefined') {
    // Servidor: siempre nueva instancia para evitar estado compartido
    return makeQueryClient();
  }

  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }

  return browserQueryClient;
}
