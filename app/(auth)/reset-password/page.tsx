import { Suspense } from 'react';
import { ResetPasswordPageClient } from './ResetPasswordPageClient';

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-foreground">Nueva contraseña</h1>
          <p className="text-sm text-muted-foreground">Elige una contraseña segura para tu cuenta.</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <Suspense fallback={<p className="text-sm text-center text-muted-foreground">Cargando...</p>}>
            <ResetPasswordPageClient />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
