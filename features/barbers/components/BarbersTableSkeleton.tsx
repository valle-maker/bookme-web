export function BarbersTableSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden animate-pulse">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {['Nombre', 'Especialidades', 'Entrada', 'Salida', 'Estado', ''].map((h) => (
                <th key={h} className="px-4 py-3">
                  <div className="h-4 bg-muted rounded w-20" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                <td className="px-4 py-3"><div className="h-4 bg-muted rounded w-28" /></td>
                <td className="px-4 py-3"><div className="h-4 bg-muted rounded w-40" /></td>
                <td className="px-4 py-3"><div className="h-4 bg-muted rounded w-14" /></td>
                <td className="px-4 py-3"><div className="h-4 bg-muted rounded w-14" /></td>
                <td className="px-4 py-3"><div className="h-5 bg-muted rounded-full w-16" /></td>
                <td className="px-4 py-3"><div className="h-7 bg-muted rounded w-24" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
