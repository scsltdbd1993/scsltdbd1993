import axios from 'axios';
import { env } from '../config/env.js';

export type LlmNormalizationRequest = {
  raw: unknown;
};

export type LlmNormalizationResponse = {
  requests: Array<{
    name?: string;
    method: string;
    url: string;
    headers?: Record<string, string>;
    body?: unknown;
  }>;
};

export type LlmRepairRequest = {
  request: {
    method: string;
    url: string;
    body?: unknown;
  };
  error: {
    status: number;
    message: string;
    responseBody?: unknown;
  };
};

export type LlmRepairResponse = {
  rationale: string;
  body: unknown;
};

class OpenAiClient {
  private baseURL = 'https://api.openai.com/v1';

  async normalize(input: LlmNormalizationRequest): Promise<LlmNormalizationResponse> {
    const response = await axios.post(
      `${this.baseURL}/responses`,
      {
        model: 'gpt-5-codex',
        input: [
          {
            role: 'system',
            content:
              'You convert JSON payloads or Postman collections into a strict JSON array of request objects with method, url, headers, body. Do not include commentary.'
          },
          { role: 'user', content: JSON.stringify(input.raw) }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${env.OPENAI_API_KEY}`
        }
      }
    );
    const text = response.data.output[0].content[0].text ?? '[]';
    const requests = JSON.parse(text);
    return { requests };
  }

  async repair(input: LlmRepairRequest): Promise<LlmRepairResponse> {
    const response = await axios.post(
      `${this.baseURL}/responses`,
      {
        model: 'gpt-5-codex',
        input: [
          {
            role: 'system',
            content:
              'You repair API payloads for Genesys Cloud. Output JSON with keys "body" (corrected payload) and "rationale" (string).'
          },
          { role: 'user', content: JSON.stringify(input) }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${env.OPENAI_API_KEY}`
        }
      }
    );
    const text = response.data.output[0].content[0].text ?? '{}';
    const parsed = JSON.parse(text);
    return parsed;
  }
}

export const openAiClient = new OpenAiClient();
