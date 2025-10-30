import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import type { ExecutionPlan, TemplateIngestionResult } from '@genesys-ops/shared';

export function useTemplates() {
  const queryClient = useQueryClient();
  const list = useQuery({
    queryKey: ['templates'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ templates: { plan: ExecutionPlan }[] }>('/templates');
      return data.templates;
    }
  });

  const ingest = useMutation({
    mutationFn: async (payload: unknown) => {
      const { data } = await apiClient.post<TemplateIngestionResult>('/templates/ingest', payload);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['templates'] })
  });

  const run = useMutation({
    mutationFn: async ({ id, substitutions }: { id: string; substitutions?: Record<string, string> }) => {
      const { data } = await apiClient.post(`/templates/${id}/run`, { substitutions });
      return data;
    }
  });

  return { list, ingest, run };
}
