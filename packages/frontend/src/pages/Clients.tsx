import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useState } from 'react';

export default function Clients() {
  const queryClient = useQueryClient();
  const clients = useQuery({ queryKey: ['clients'], queryFn: async () => (await apiClient.get('/clients')).data });
  const [name, setName] = useState('');
  const createMutation = useMutation({
    mutationFn: async () => (await apiClient.post('/clients', { name })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setName('');
    }
  });
  const rotateMutation = useMutation({
    mutationFn: async (id: string) => (await apiClient.post(`/clients/${id}/rotate`, {})).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] })
  });

  return (
    <div className="flex h-full flex-col gap-4">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">OAuth clients</h2>
        <div className="flex gap-2 text-sm">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Client name"
            className="rounded bg-slate-800 px-3 py-1"
          />
          <button className="rounded bg-primary/80 px-3 py-1" type="button" onClick={() => createMutation.mutate()}>
            Create client
          </button>
        </div>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto">
        {clients.data?.clients?.map((client: any) => (
          <div key={client.id} className="rounded border border-slate-800 bg-slate-900/60 p-3 text-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{client.name}</p>
                <p className="text-xs text-slate-400">Grant: {client.authorizedGrantType}</p>
              </div>
              <button className="rounded bg-amber-500/80 px-3 py-1" type="button" onClick={() => rotateMutation.mutate(client.id)}>
                Rotate secret
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Stored metadata encrypted. Secret never displayed. Last rotation:{' '}
              {clients.data?.metadata?.find((m: any) => m.clientId === client.clientId)?.rotatedAt ?? 'never'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
