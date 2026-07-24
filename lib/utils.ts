import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Combina clsx + tailwind-merge para merge seguro de clases */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formatea una fecha ISO como fecha y hora legible en español.
 * @example formatDateTime('2024-06-15T10:30:00') → '15 jun 2024, 10:30'
 */
export function formatDateTime(isoString: string): string {
  return new Date(isoString).toLocaleString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formatea una fecha ISO como fecha legible en español.
 * @example formatDate('2024-06-15T10:30:00') → '15 jun 2024'
 */
export function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Formatea una fecha ISO como hora legible.
 * @example formatTime('2024-06-15T10:30:00') → '10:30'
 */
export function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formatea un número como moneda COP.
 * @example formatCurrency(50000) → '$50.000'
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Construye el nombre completo de un usuario.
 * @example getFullName({ name: 'Juan', lastName: 'Pérez' }) → 'Juan Pérez'
 */
export function getFullName(user: { name: string; lastName: string }): string {
  return `${user.name} ${user.lastName}`.trim();
}

/**
 * Obtiene las iniciales de un nombre completo (máximo 2 letras).
 * @example getInitials('Juan Pérez') → 'JP'
 */
export function getInitials(fullName: string): string {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}
