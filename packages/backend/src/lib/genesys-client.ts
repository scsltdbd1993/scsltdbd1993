import axios, { type AxiosInstance } from 'axios';
import { env } from '../config/env.js';

export type OAuthToken = {
  access_token: string;
  token_type: string;
  expires_in: number;
  token_expires_at: number;
};

class GenesysApiClient {
  private client: AxiosInstance;
  private token?: OAuthToken;

  constructor() {
    const baseURL = env.GENESYS_API_BASE ?? `https://api.${env.GENESYS_REGION}`;
    this.client = axios.create({
      baseURL,
      timeout: 15000
    });
  }

  private async ensureToken(): Promise<string> {
    const now = Date.now();
    if (this.token && this.token.token_expires_at > now + 60000) {
      return this.token.access_token;
    }

    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');

    const response = await axios.post<OAuthToken>(
      `${this.client.defaults.baseURL}/oauth/token`,
      params,
      {
        auth: {
          username: env.GENESYS_CLIENT_ID,
          password: env.GENESYS_CLIENT_SECRET
        },
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    const body = response.data;
    this.token = {
      ...body,
      token_expires_at: Date.now() + body.expires_in * 1000
    };
    return this.token.access_token;
  }

  async request<T>(config: { method: string; url: string; data?: unknown; params?: Record<string, unknown>; headers?: Record<string, string> }) {
    const token = await this.ensureToken();
    const response = await this.client.request<T>({
      method: config.method,
      url: config.url,
      data: config.data,
      params: config.params,
      headers: {
        Authorization: `Bearer ${token}`,
        ...config.headers
      }
    });
    return response.data;
  }

  async fetchCollection<T>(url: string, params?: Record<string, unknown>) {
    return this.request<{ entities: T[] }>({ method: 'GET', url, params });
  }
}

export const genesysClient = new GenesysApiClient();
