export function AppointmentsTableSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden animate-pulse">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {['Cliente', 'Barbero', 'Servicio', 'Fecha', 'Hora', 'Estado', 'Acciones'].map((h) => (
                <th key={h} className="text-left px-4 py-3">
                  <div className="h-3.5 bg-muted rounded w-16" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                <td className="px-4 py-3"><div className="h-4 bg-muted rounded w-28" /></td>
                <td className="px-4 py-3"><div className="h-4 bg-muted rounded w-24" /></td>
                <td className="px-4 py-3"><div className="h-4 bg-muted rounded w-32" /></td>
                <td className="px-4 py-3"><div className="h-4 bg-muted rounded w-20" /></td>
                <td className="px-4 py-3"><div className="h-4 bg-muted rounded w-14" /></td>
                <td className="px-4 py-3"><div className="h-5 bg-muted rounded-full w-20" /></td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <div className="h-6 bg-muted rounded-md w-10" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
