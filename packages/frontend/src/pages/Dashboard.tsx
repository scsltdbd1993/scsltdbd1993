import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { mockRegionList } from '@genesys-ops/shared';

function StatsCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-4">
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const users = useQuery({ queryKey: ['users'], queryFn: async () => (await apiClient.get('/users')).data });
  const templates = useQuery({ queryKey: ['templates'], queryFn: async () => (await apiClient.get('/templates')).data });
  return (
    <div className="flex h-full flex-col gap-6">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatsCard title="Users" value={users.data?.entities?.length ?? '–'} />
        <StatsCard title="Templates" value={templates.data?.templates?.length ?? '–'} />
        <StatsCard title="Regions" value={mockRegionList.length} />
      </section>
      <section className="rounded-lg border border-slate-800 bg-slate-950/50 p-4">
        <h2 className="text-lg font-semibold">Realtime controls</h2>
        <p className="text-sm text-slate-400">
          Select a module from the navigation to view and update Genesys Cloud resources without leaving this page.
        </p>
      </section>
    </div>
  );
}
