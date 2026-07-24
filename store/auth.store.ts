/**
 * Auth store — fuente de verdad para el estado de autenticación.
 *
 * Sprint 1: definición de tipos y claves de storage.
 * Sprint 2 (Auth): se añadirán actions (login, logout, register).
 */

/** Claves de localStorage — única fuente de verdad, nunca hardcodear strings */
export const AUTH_STORAGE_KEYS = {
  token: 'bookme_token',
  user: 'bookme_user',
} as const;

/** Roles del sistema — espejo del enum del backend */
export type UserRole = 'CLIENT' | 'BARBER' | 'ADMIN';

/** Datos mínimos del usuario autenticado almacenados en cliente */
export interface AuthUser {
  email: string;
  role: UserRole;
}

/** Shape completo del estado de autenticación */
export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  /** true mientras se hidrata el estado desde localStorage */
  isLoading: boolean;
}

/** Estado inicial — siempre no autenticado con isLoading=true */
export const initialAuthState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
};
