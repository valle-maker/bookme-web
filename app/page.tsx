export default function HomePage() {
  const stack = [
    { label: 'Next.js 16', detail: 'App Router' },
    { label: 'React 19', detail: 'Server & Client Components' },
    { label: 'TypeScript', detail: 'Strict mode' },
    { label: 'Tailwind CSS v4', detail: 'CSS-first, tokens oklch' },
    { label: 'TanStack Query v5', detail: 'QueryProvider activo' },
    { label: 'Axios', detail: 'Instancia central + interceptores' },
    { label: 'next-themes', detail: 'Dark / light mode listo' },
    { label: 'Sonner', detail: 'Toast notifications activo' },
    { label: 'Zod', detail: 'Instalado' },
    { label: 'React Hook Form', detail: 'Instalado' },
    { label: 'Framer Motion', detail: 'Instalado' },
    { label: 'Lucide React', detail: 'Instalado' },
  ];

  const architecture = [
    { path: 'features/', detail: 'auth - users - barbers - services - appointments' },
    { path: 'components/', detail: 'common - layout' },
    { path: 'lib/', detail: 'axios - query-client - utils' },
    { path: 'providers/', detail: 'Auth - Query - Theme' },
    { path: 'hooks/', detail: 'useAuth - usePagination' },
    { path: 'constants/', detail: 'query-keys - routes' },
    { path: 'types/', detail: 'api.types - common.types' },
    { path: 'store/', detail: 'auth.store' },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-6 py-20">

        <div className="mb-14 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-sm">
              BM
            </div>
            <span className="text-xl font-bold tracking-tight">BookMe</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
            Sprint 1 completado
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Proyecto inicializado</h1>
          <p className="text-muted-foreground">
            Stack configurado, arquitectura feature-based en su lugar, providers activos.
          </p>
        </div>

        <section className="mb-10 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Stack
          </h2>
          <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
            {stack.map(({ label, detail }) => (
              <div key={label} className="flex items-center justify-between px-4 py-2.5 bg-card">
                <span className="text-sm font-medium">{label}</span>
                <span className="text-sm text-muted-foreground">{detail}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Arquitectura
          </h2>
          <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
            {architecture.map(({ path, detail }) => (
              <div key={path} className="flex items-center justify-between px-4 py-2.5 bg-card">
                <code className="text-sm font-mono text-primary">{path}</code>
                <span className="text-sm text-muted-foreground">{detail}</span>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-14 text-center text-sm text-muted-foreground">
          Proximo paso:{' '}
          <strong className="text-foreground">Sprint 2 - Sistema de Autenticacion</strong>
        </p>

      </div>
    </main>
  );
}
