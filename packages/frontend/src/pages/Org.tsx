import { useMutation, useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';

export default function Org() {
  const settings = useQuery({ queryKey: ['org-settings'], queryFn: async () => (await apiClient.get('/org/settings')).data });
  const signup = useQuery({ queryKey: ['signup'], queryFn: async () => (await apiClient.get('/org/signup')).data });
  const ensure = useMutation({
    mutationFn: async () => (await apiClient.post('/org/signup/ensure', {})).data
  });

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Organization settings</h2>
        <button className="rounded bg-primary/80 px-4 py-2 text-sm" type="button" onClick={() => ensure.mutate()}>
          Ensure signup enabled
        </button>
      </header>
      <section className="rounded border border-slate-800 bg-slate-900/70 p-4 text-sm">
        <p className="text-slate-400">Open signup enabled: {String(settings.data?.openSignupEnabled)}</p>
        <p className="text-slate-400">Current domain: {settings.data?.domain || 'unknown'}</p>
      </section>
      <section className="rounded border border-slate-800 bg-slate-900/70 p-4 text-sm">
        <p className="text-slate-300">Signup link</p>
        <p className="truncate text-xs text-slate-400">{signup.data?.link ?? 'Not generated'}</p>
      </section>
    </div>
  );
}
