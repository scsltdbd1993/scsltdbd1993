import { useEffect } from 'react';
import { useAuditStore } from '../store/audit-store';
import type { WebsocketEvent } from '@genesys-ops/shared';

export function useWebsocket() {
  const addEvent = useAuditStore((state) => state.addEvent);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const socket = new WebSocket(`${protocol}://${window.location.host}/ws`);
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data) as WebsocketEvent;
      if (data.type === 'audit-log') {
        addEvent(data.entry);
      }
    };
    return () => {
      socket.close();
    };
  }, [addEvent]);
}
