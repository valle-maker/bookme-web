'use client';

import { useContext } from 'react';

import { AuthContext } from '@/providers/AuthProvider';

/**
 * Hook para consumir el AuthContext.
 *
 * Lanza un error descriptivo si se usa fuera del AuthProvider,
 * evitando referencias indefinidas silenciosas.
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }

  return context;
}
