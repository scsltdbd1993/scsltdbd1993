import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useState } from 'react';

export default function Users() {
  const queryClient = useQueryClient();
  const users = useQuery({ queryKey: ['users'], queryFn: async () => (await apiClient.get('/users')).data });
  const [selected, setSelected] = useState<string | null>(null);
  const statusMutation = useMutation({
    mutationFn: async ({ id, state }: { id: string; state: string }) =>
      (await apiClient.post(`/users/${id}/status`, { state })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
  });
  const resetMutation = useMutation({
    mutationFn: async (id: string) => (await apiClient.post(`/users/${id}/reset-password`, {})).data
  });

  return (
    <div className="flex h-full flex-col gap-4">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Users</h2>
        {selected && (
          <div className="flex gap-2 text-sm">
            <button
              className="rounded bg-primary/80 px-3 py-1"
              onClick={() => statusMutation.mutate({ id: selected, state: 'active' })}
              type="button"
            >
              Activate
            </button>
            <button
              className="rounded bg-amber-500/80 px-3 py-1"
              onClick={() => statusMutation.mutate({ id: selected, state: 'inactive' })}
              type="button"
            >
              Suspend
            </button>
            <button
              className="rounded bg-rose-500/80 px-3 py-1"
              onClick={() => resetMutation.mutate(selected)}
              type="button"
            >
              Reset password
            </button>
          </div>
        )}
      </header>
      <div className="flex-1 overflow-auto rounded-lg border border-slate-800">
        <table className="w-full min-w-full divide-y divide-slate-800 text-sm">
          <thead className="bg-slate-900/60 text-left uppercase text-slate-400">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">State</th>
            </tr>
          </thead>
          <tbody>
            {users.data?.entities?.map((user: any) => (
              <tr
                key={user.id}
                onClick={() => setSelected(user.id)}
                className={`cursor-pointer transition hover:bg-slate-800/40 ${selected === user.id ? 'bg-slate-800/40' : ''}`}
              >
                <td className="px-4 py-2">{user.name}</td>
                <td className="px-4 py-2 text-slate-400">{user.email}</td>
                <td className="px-4 py-2 capitalize">{user.state}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
