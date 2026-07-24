import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

import type { ApiErrorResponse } from '@/types/api.types';
import { AUTH_STORAGE_KEYS } from '@/store/auth.store';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error(
    '[BookMe] NEXT_PUBLIC_API_URL no esta definida. ' +
      'Crea un archivo .env.local con NEXT_PUBLIC_API_URL=<url-del-backend>',
  );
}

/**
 * Instancia central de Axios para el backend BookMe.
 *
 * REGLAS:
 * - Todas las llamadas HTTP deben pasar por esta instancia.
 * - Nunca usar axios directamente en componentes o hooks.
 * - La URL base se lee exclusivamente del entorno.
 */
export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: adjunta el JWT a cada request saliente.
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem(AUTH_STORAGE_KEYS.token);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: unknown) => Promise.reject(error),
);

// Response interceptor: limpia storage y redirige al login en caso de 401.
// Se excluyen los endpoints de /auth/ para no redirigir cuando el login
// falla por credenciales incorrectas.
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const requestUrl = error.config?.url ?? '';
      const isAuthEndpoint = requestUrl.includes('/auth/');

      localStorage.removeItem(AUTH_STORAGE_KEYS.token);
      localStorage.removeItem(AUTH_STORAGE_KEYS.user);

      if (!isAuthEndpoint) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
