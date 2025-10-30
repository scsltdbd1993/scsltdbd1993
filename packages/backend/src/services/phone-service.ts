import { genesysClient } from '../lib/genesys-client.js';

export async function listPhones() {
  return genesysClient.request<{ entities: any[] }>({ method: 'GET', url: '/api/v2/telephony/providers/edges/phones' });
}

export async function listBasePhones() {
  return genesysClient.request<{ entities: any[] }>({ method: 'GET', url: '/api/v2/telephony/providers/edges/basephones' });
}

export async function createPhone(payload: any) {
  return genesysClient.request({ method: 'POST', url: '/api/v2/telephony/providers/edges/phones', data: payload });
}
