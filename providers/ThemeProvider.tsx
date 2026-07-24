'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ReactNode } from 'react';

interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * Wrapper sobre next-themes.
 *
 * - attribute="class" → aplica dark/light como clase en <html>
 * - defaultTheme="system" → respeta la preferencia del sistema operativo
 * - enableSystem → habilita detección automática de preferencia del SO
 * - disableTransitionOnChange → evita parpadeo al cambiar tema
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
