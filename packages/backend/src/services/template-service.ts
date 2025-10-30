import { nanoid } from 'nanoid';
import { z } from 'zod';
import {
  templateRequestSchema,
  templatePrefetchSchema,
  executionPlanSchema,
  type ExecutionPlan,
  type TemplateIngestionResult,
  dedupeExplanation
} from '@genesys-ops/shared';
import { openAiClient } from '../lib/openai.js';

const postmanSchema = z.object({
  info: z.object({ name: z.string() }).optional(),
  item: z.array(
    z.object({
      name: z.string().optional(),
      request: z.object({
        method: z.string(),
        url: z.union([z.string(), z.object({ raw: z.string() })]),
        header: z.array(z.object({ key: z.string(), value: z.string() })).optional(),
        body: z.object({ mode: z.string().optional(), raw: z.string().optional() }).optional()
      })
    })
  )
});

const idSegmentRegex = /\/(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\d{6,}|[A-Z0-9]{10,})/gi;

function normalizeHost(url: string) {
  return url.replace(/https:\/\/apps\.[^/]+/g, 'https://apps.{{domain}}');
}

function canonicalKey(method: string, url: string, body?: unknown, headers?: Record<string, string>) {
  try {
    const withoutHost = new URL(url, 'https://placeholder').pathname;
    const bodyKeys = body && typeof body === 'object' ? Object.keys(body as Record<string, unknown>).sort() : [];
    const headerKeys = headers ? Object.keys(headers).sort() : [];
    return `${method.toUpperCase()}|${withoutHost}|${bodyKeys.join(',')}|${headerKeys.join(',')}`;
  } catch {
    return `${method}|${url}`;
  }
}

const methodWeights: Record<string, number> = {
  POST: 3,
  PATCH: 3,
  PUT: 2.5,
  DELETE: 1.5,
  GET: 1
};

function powerScore(method: string, body?: unknown, headers?: Record<string, string>, name?: string) {
  const weight = methodWeights[method.toUpperCase()] ?? 1;
  const bodyString = body ? JSON.stringify(body) : '';
  const bodySize = bodyString.length;
  const bodyKeys = body && typeof body === 'object' ? Object.keys(body as Record<string, unknown>).length : 0;
  const headerCount = headers ? Object.keys(headers).length : 0;
  const nameBonus = name && name.length > 10 ? 0.5 : 0;
  return weight * Math.log1p(bodySize) + 0.5 * bodyKeys + 0.2 * headerCount + nameBonus;
}

export type IngestOptions = {
  runAcrossAllIds?: boolean;
  name?: string;
  description?: string;
};

export async function ingestTemplate(payload: unknown, options: IngestOptions = {}): Promise<TemplateIngestionResult> {
  let requests: Array<{ name?: string; method: string; url: string; headers?: Record<string, string>; body?: unknown }> = [];
  let templateName = options.name ?? 'Imported Template';
  const postman = postmanSchema.safeParse(payload);
  if (postman.success) {
    templateName = postman.data.info?.name ?? templateName;
    requests = postman.data.item.map((item) => ({
      name: item.name,
      method: item.request.method,
      url: typeof item.request.url === 'string' ? item.request.url : item.request.url.raw,
      headers: item.request.header?.reduce<Record<string, string>>((acc, header) => {
        acc[header.key] = header.value;
        return acc;
      }, {}),
      body: item.request.body?.raw ? JSON.parse(item.request.body.raw) : undefined
    }));
  } else {
    const normalized = await openAiClient.normalize({ raw: payload });
    requests = normalized.requests as typeof requests;
  }

  const dedupeMap = new Map<string, { score: number; request: z.infer<typeof templateRequestSchema>; duplicates: string[] }>();

  for (const request of requests) {
    const normalizedUrl = normalizeHost(request.url);
    const idPlaceholders: string[] = [];
    const placeholderUrl = normalizedUrl.replace(idSegmentRegex, (segment) => {
      const value = segment.slice(1);
      const resourceKey = value.length > 20 ? 'id' : 'resource';
      const placeholder = `{{${resourceKey}_id}}`;
      idPlaceholders.push(placeholder);
      return `/${placeholder}`;
    });
    const canonical = canonicalKey(request.method, placeholderUrl, request.body, request.headers);
    const score = powerScore(request.method, request.body, request.headers, request.name);
    const req = templateRequestSchema.parse({
      id: nanoid(),
      name: request.name ?? `${request.method} ${placeholderUrl}`,
      method: request.method.toUpperCase() as z.infer<typeof templateRequestSchema>['method'],
      url: placeholderUrl,
      headers: request.headers,
      body: request.body,
      metadata: {
        score,
        canonicalKey: canonical,
        removedDuplicates: [],
        originalSource: postman.success ? 'postman' : 'json'
      }
    });
    const existing = dedupeMap.get(canonical);
    if (!existing || score > existing.score) {
      if (existing) {
        const removed = [existing.request.id, ...existing.duplicates];
        req.metadata.removedDuplicates = removed;
        dedupeMap.set(canonical, { score, request: req, duplicates: removed });
      } else {
        dedupeMap.set(canonical, { score, request: req, duplicates: [] });
      }
      continue;
    }
    existing.duplicates.push(req.id);
  }

  const keptRequests = Array.from(dedupeMap.values()).map((entry) => entry.request);
  const duplicates = Array.from(dedupeMap.entries())
    .map(([canonicalKeyValue, value]) => ({
      canonicalKey: canonicalKeyValue,
      keptRequestId: value.request.id,
      removedRequestIds: value.duplicates
    }))
    .filter((dup) => dup.removedRequestIds.length > 0);

  const prefetches = keptRequests
    .flatMap((req) => {
      const match = req.url.match(/\{\{(\w+)_id\}\}/);
      if (!match) return [];
      const resource = match[1];
      return [
        templatePrefetchSchema.parse({
          id: nanoid(),
          name: `Fetch ${resource} IDs`,
          method: 'GET',
          url: `/api/v2/${resource}s`,
          targetCollection: `${resource}s`
        })
      ];
    })
    .reduce<z.infer<typeof templatePrefetchSchema>[]>((acc, prefetch) => {
      if (acc.some((p) => p.targetCollection === prefetch.targetCollection)) return acc;
      acc.push(prefetch);
      return acc;
    }, []);

  const plan: ExecutionPlan = executionPlanSchema.parse({
    id: nanoid(),
    name: templateName,
    description: options.description ?? dedupeExplanation,
    prefetch: prefetches,
    requests: keptRequests,
    runAcrossAllIds: options.runAcrossAllIds ?? false
  });

  return {
    plan,
    duplicates
  };
}
