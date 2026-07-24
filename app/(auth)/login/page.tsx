import type { Metadata } from 'next';
import Link from 'next/link';

import { LoginForm } from '@/features/auth/components';

export const metadata: Metadata = {
  title: 'Iniciar sesion',
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm space-y-8">

        {/* Logo + titulo */}
        <div className="space-y-2 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-bold text-lg">
            BM
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Iniciar sesion
          </h1>
          <p className="text-sm text-muted-foreground">
            Accede a tu cuenta de BookMe
          </p>
        </div>

        {/* Formulario */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <LoginForm />
        </div>

        {/* Link a registro */}
        <p className="text-center text-sm text-muted-foreground">
          No tienes cuenta?{' '}
          <Link href="/register" className="font-medium text-foreground hover:underline">
            Registrate
          </Link>
        </p>

      </div>
    </main>
  );
}
