import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useAuditStore } from '../store/audit-store';

export function useAuditFeed() {
  const setEvents = useAuditStore((state) => state.setEvents);
  const query = useQuery({
    queryKey: ['audit'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ logs: any[] }>('/audit');
      return data.logs;
    }
  });

  useEffect(() => {
    if (query.data) {
      setEvents(query.data);
    }
  }, [query.data, setEvents]);

  return query;
}
