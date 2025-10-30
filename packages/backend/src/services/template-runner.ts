import axios from 'axios';
import { genesysClient } from '../lib/genesys-client.js';
import type { ExecutionPlan, RepairSuggestion, TemplateRequest } from '@genesys-ops/shared';
import { openAiClient } from '../lib/openai.js';
import { websocketHub } from '../websocket/hub.js';
import { recordAudit } from '../persistence/audit-repo.js';

async function executePrefetch(prefetch: ExecutionPlan['prefetch'][number]) {
  const data = await genesysClient.request<{ entities?: { id: string }[] }>({ method: 'GET', url: prefetch.url });
  const entities = (data as any).entities ?? [];
  return entities.map((entity: any) => entity[prefetch.idField] ?? entity.id).filter(Boolean);
}

async function executeRequest(request: TemplateRequest, substitutions: Record<string, string>, actor: string) {
  const url = request.url.replace(/\{\{(\w+)\}\}/g, (_match, key) => substitutions[key] ?? substitutions[`${key}_id`] ?? '');
  try {
    const payload = await genesysClient.request({
      method: request.method,
      url,
      data: request.body,
      headers: request.headers
    });
    websocketHub.broadcast({
      type: 'template-execution-progress',
      planId: substitutions.planId,
      requestId: request.id,
      status: 'success',
      payload
    });
    recordAudit({
      actor,
      action: `template:${request.method}`,
      resourceType: 'template-request',
      resourceId: request.id,
      diff: { url, body: request.body }
    });
    return { ok: true, payload };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response && [400, 401, 403, 404, 409, 412].includes(error.response.status)) {
      const suggestion = await openAiClient.repair({
        request: { method: request.method, url, body: request.body },
        error: {
          status: error.response.status,
          message: error.message,
          responseBody: error.response.data
        }
      });
      const repair: RepairSuggestion = {
        suggestionId: `${request.id}-repair`,
        requestId: request.id,
        originalBody: request.body,
        suggestedBody: suggestion.body,
        rationale: suggestion.rationale ?? 'LLM generated suggestion'
      };
      websocketHub.broadcast({
        type: 'template-execution-progress',
        planId: substitutions.planId,
        requestId: request.id,
        status: 'error',
        payload: { error: error.message, repair }
      });
      return { ok: false, error: error.message, repair };
    }
    websocketHub.broadcast({
      type: 'template-execution-progress',
      planId: substitutions.planId,
      requestId: request.id,
      status: 'error',
      payload: { error: (error as Error).message }
    });
    return { ok: false, error: (error as Error).message };
  }
}

export async function runExecutionPlan(plan: ExecutionPlan, actor: string, options: { substitutions?: Record<string, string> } = {}) {
  const substitutions: Record<string, string> = {
    planId: plan.id,
    domain: options.substitutions?.domain ?? '{{domain}}',
    ...options.substitutions
  };

  let ids: string[] = [];
  for (const prefetch of plan.prefetch) {
    const fetched = await executePrefetch(prefetch);
    ids = fetched;
    if (!substitutions[`${prefetch.targetCollection}_ids`]) {
      substitutions[`${prefetch.targetCollection}_ids`] = JSON.stringify(fetched);
    }
  }

  const runAcrossAll = plan.runAcrossAllIds && ids.length > 0;

  if (!runAcrossAll && ids[0]) {
    substitutions['auto'] = ids[0];
  }

  const results = [];
  if (runAcrossAll) {
    for (const id of ids) {
      substitutions['auto'] = id;
      for (const request of plan.requests) {
        results.push(await executeRequest(request, substitutions, actor));
      }
    }
  } else {
    for (const request of plan.requests) {
      results.push(await executeRequest(request, substitutions, actor));
    }
  }
  return results;
}
