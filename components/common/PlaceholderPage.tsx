import type { LucideIcon } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  description: string;
  Icon: LucideIcon;
  endpoints?: string[];
  accessRoles?: string[];
  sprint?: string;
}

export function PlaceholderPage({
  title,
  description,
  Icon,
  endpoints,
  accessRoles,
  sprint = 'Sprint 4',
}: PlaceholderPageProps) {
  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="rounded-xl border border-border bg-card p-8 space-y-6">
        <div className="flex items-start gap-5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
            <Icon className="h-7 w-7 text-primary" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-foreground">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
            {sprint}
          </span>
          {accessRoles?.map((role) => (
            <span
              key={role}
              className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary"
            >
              {role}
            </span>
          ))}
        </div>

        {endpoints && endpoints.length > 0 && (
          <div className="rounded-lg bg-muted/50 border border-border p-4 space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Endpoints del backend
            </p>
            {endpoints.map((ep) => (
              <p key={ep} className="text-xs font-mono text-muted-foreground">
                {ep}
              </p>
            ))}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Este modulo sera implementado en el siguiente sprint.
        </p>
      </div>
    </div>
  );
}
