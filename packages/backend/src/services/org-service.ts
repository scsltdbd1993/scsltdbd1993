import { genesysClient } from '../lib/genesys-client.js';
import { saveSignupLink, getSignupLink } from '../persistence/signup-repo.js';
import type { SignupLinkRecord } from '@genesys-ops/shared';

export async function fetchOrgSettings() {
  return genesysClient.request({ method: 'GET', url: '/api/v2/organizations/me' });
}

export async function ensureSignupEnabled(): Promise<SignupLinkRecord> {
  const org = await fetchOrgSettings();
  if (!org.openSignupEnabled) {
    await genesysClient.request({
      method: 'PATCH',
      url: '/api/v2/organizations/me',
      data: { openSignupEnabled: true }
    });
  }
  const signup = await genesysClient.request<{ signupUrl: string }>({
    method: 'GET',
    url: '/api/v2/organizations/me/signupurl'
  });
  const record: SignupLinkRecord = {
    enabled: true,
    link: signup.signupUrl,
    updatedAt: new Date().toISOString()
  };
  saveSignupLink(record);
  return record;
}

export function readSignupLink() {
  return getSignupLink();
}
