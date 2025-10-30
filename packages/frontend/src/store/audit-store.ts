import { create } from 'zustand';
import type { AuditLogEntry } from '@genesys-ops/shared';

interface AuditState {
  events: AuditLogEntry[];
  addEvent: (event: AuditLogEntry) => void;
  setEvents: (events: AuditLogEntry[]) => void;
}

export const useAuditStore = create<AuditState>((set) => ({
  events: [],
  addEvent: (event) =>
    set((state) => ({
      events: [event, ...state.events].slice(0, 100)
    })),
  setEvents: (events) => set({ events })
}));
