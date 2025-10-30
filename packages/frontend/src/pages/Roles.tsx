import { useMutation, useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useMemo } from 'react';

export default function Roles() {
  const permissions = useQuery({ queryKey: ['permissions'], queryFn: async () => (await apiClient.get('/roles/permissions')).data });
  const ensureEmployee = useMutation({
    mutationFn: async () => (await apiClient.post('/roles/employee/ensure', {})).data
  });

  const grouped = useMemo(() => {
    const groups: Record<string, string[]> = {};
    (permissions.data ?? []).forEach((perm: any) => {
      groups[perm.domain] = groups[perm.domain] ?? [];
      groups[perm.domain].push(perm.permission);
    });
    return groups;
  }, [permissions.data]);

  return (
    <div className="flex h-full flex-col gap-4">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Roles & permissions</h2>
        <button className="rounded bg-accent/80 px-4 py-2 text-sm" type="button" onClick={() => ensureEmployee.mutate()}>
          Ensure employee base role
        </button>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto rounded border border-slate-800 p-4">
        {Object.entries(grouped).map(([domain, perms]) => (
          <details key={domain} className="rounded border border-slate-800 bg-slate-900/60">
            <summary className="cursor-pointer px-3 py-2 font-semibold">{domain}</summary>
            <ul className="space-y-1 px-4 pb-3 text-xs text-slate-300">
              {perms.map((perm) => (
                <li key={perm} className="border-b border-slate-800/60 py-1 last:border-b-0">
                  {perm}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}
