import { useState } from 'react';
import { useTemplates } from '../hooks/useTemplates';
import type { ExecutionPlan } from '@genesys-ops/shared';

export default function Templates() {
  const { list, ingest, run } = useTemplates();
  const [selectedPlan, setSelectedPlan] = useState<ExecutionPlan | null>(null);
  const [json, setJson] = useState('');
  const [domain, setDomain] = useState('mypurecloud.com');

  return (
    <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-[2fr,1fr]">
      <section className="space-y-4">
        <header className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Templates</h2>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Domain</span>
            <input
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="rounded bg-slate-800 px-2 py-1"
              placeholder="apps domain"
            />
          </div>
        </header>
        <div className="space-y-2">
          <textarea
            value={json}
            onChange={(e) => setJson(e.target.value)}
            placeholder="Paste Postman collection or JSON"
            className="h-40 w-full rounded border border-slate-800 bg-slate-950/70 p-3 text-sm"
          />
          <button
            className="rounded bg-primary/80 px-4 py-2 text-sm"
            type="button"
            onClick={() => {
              try {
                const parsed = JSON.parse(json);
                ingest.mutate(parsed, {
                  onSuccess: (data) => {
                    setSelectedPlan(data.plan);
                  }
                });
              } catch (error) {
                alert((error as Error).message);
              }
            }}
          >
            Ingest template
          </button>
        </div>
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-300">Stored plans</h3>
          <ul className="space-y-2">
            {list.data?.map((template) => (
              <li key={template.plan.id}>
                <button
                  className={`w-full rounded border border-slate-800 px-3 py-2 text-left text-sm ${
                    selectedPlan?.id === template.plan.id ? 'bg-slate-800/60' : 'bg-slate-900/40'
                  }`}
                  type="button"
                  onClick={() => setSelectedPlan(template.plan)}
                >
                  <span className="font-semibold">{template.plan.name}</span>
                  <p className="text-xs text-slate-400">{template.plan.description}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="space-y-4">
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
          <h3 className="text-sm font-semibold text-slate-300">Execution detail</h3>
          {selectedPlan ? (
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs uppercase text-slate-500">Prefetch</p>
                <ul className="list-disc space-y-1 pl-4">
                  {selectedPlan.prefetch.map((prefetch) => (
                    <li key={prefetch.id}>{prefetch.name}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs uppercase text-slate-500">Requests</p>
                <ul className="space-y-2">
                  {selectedPlan.requests.map((request) => (
                    <li key={request.id} className="rounded border border-slate-800 p-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span className="font-semibold text-primary">{request.method}</span>
                        <span>{request.metadata.score.toFixed(2)}</span>
                      </div>
                      <p className="text-sm text-slate-200">{request.url}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                className="w-full rounded bg-accent/80 px-4 py-2 text-sm"
                type="button"
                onClick={() =>
                  run.mutate({
                    id: selectedPlan.id,
                    substitutions: { domain }
                  })
                }
              >
                Run plan
              </button>
            </div>
          ) : (
            <p className="text-sm text-slate-400">Select or ingest a template to view details.</p>
          )}
        </div>
      </section>
    </div>
  );
}
