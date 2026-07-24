'use client';

import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';

import {
  type AuthState,
  type AuthUser,
  initialAuthState,
  AUTH_STORAGE_KEYS,
} from '@/store/auth.store';

interface AuthContextValue extends AuthState {
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(initialAuthState);

  useEffect(() => {
    try {
      const token = localStorage.getItem(AUTH_STORAGE_KEYS.token);
      const userRaw = localStorage.getItem(AUTH_STORAGE_KEYS.user);
      if (token && userRaw) {
        const user = JSON.parse(userRaw) as AuthUser;
        setState({ token, user, isAuthenticated: true, isLoading: false });
      } else {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEYS.token);
      localStorage.removeItem(AUTH_STORAGE_KEYS.user);
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEYS.token);
    localStorage.removeItem(AUTH_STORAGE_KEYS.user);
    setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
    window.location.href = '/login';
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
