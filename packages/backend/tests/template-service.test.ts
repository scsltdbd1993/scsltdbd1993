import { describe, expect, it, vi } from 'vitest';
import { ingestTemplate } from '../src/services/template-service.js';

vi.mock('../src/lib/openai.js', () => ({
  openAiClient: {
    normalize: vi.fn().mockResolvedValue({ requests: [] })
  }
}));

describe('template ingestion', () => {
  it('keeps highest scoring duplicate', async () => {
    const payload = {
      info: { name: 'Test' },
      item: [
        {
          name: 'Base update',
          request: {
            method: 'PATCH',
            url: 'https://api.example.com/api/v2/users/123',
            header: [{ key: 'Content-Type', value: 'application/json' }],
            body: { raw: JSON.stringify({ name: 'New', department: 'Ops' }) }
          }
        },
        {
          name: 'Power update for employee lifecycle',
          request: {
            method: 'PATCH',
            url: 'https://api.example.com/api/v2/users/123',
            header: [{ key: 'Content-Type', value: 'application/json' }],
            body: { raw: JSON.stringify({ name: 'New', department: 'Global Operations' }) }
          }
        }
      ]
    };
    const result = await ingestTemplate(payload);
    expect(result.plan.requests).toHaveLength(1);
    expect(result.plan.requests[0].name).toContain('Power update');
    expect(result.duplicates[0].removedRequestIds).toHaveLength(1);
  });
});
