import { useAuditFeed } from '../hooks/useAuditFeed';
import { useAuditStore } from '../store/audit-store';

export function AuditPanel() {
  useAuditFeed();
  const events = useAuditStore((state) => state.events);
  return (
    <div className="space-y-2 text-xs text-slate-300">
      <p className="text-xs text-slate-400">Audit trail</p>
      <div className="max-h-72 overflow-y-auto">
        <ul className="space-y-2">
          {events.map((event) => (
            <li key={event.id} className="rounded border border-slate-800 bg-slate-950/60 p-2">
              <p className="font-semibold text-primary">{event.action}</p>
              <p className="text-[10px] text-slate-500">{new Date(event.createdAt).toLocaleString()}</p>
              <pre className="mt-1 whitespace-pre-wrap text-[10px] text-slate-400">{JSON.stringify(event.diff, null, 2)}</pre>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
