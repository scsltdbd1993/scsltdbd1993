import { genesysClient } from '../lib/genesys-client.js';
import { recordAudit } from '../persistence/audit-repo.js';

export async function listUsers() {
  return genesysClient.request<{ entities: any[] }>({ method: 'GET', url: '/api/v2/users' });
}

export async function updateUserStatus(userId: string, state: 'active' | 'inactive' | 'deleted', actor: string) {
  const response = await genesysClient.request({
    method: 'PATCH',
    url: `/api/v2/users/${userId}`,
    data: { state }
  });
  recordAudit({ actor, action: 'user-status', resourceType: 'user', resourceId: userId, diff: { state } });
  return response;
}

export async function resetPassword(userId: string, actor: string) {
  const response = await genesysClient.request({
    method: 'POST',
    url: `/api/v2/users/${userId}/password`,
    data: {}
  });
  recordAudit({ actor, action: 'user-reset-password', resourceType: 'user', resourceId: userId, diff: {} });
  return response;
}

export async function assignWebRtcPhone(userId: string, phoneId: string, actor: string) {
  const user = await genesysClient.request<{ id: string; station?: { id: string } }>(
    { method: 'GET', url: `/api/v2/users/${userId}` }
  );
  if (user.station?.id && user.station.id !== phoneId) {
    await genesysClient.request({ method: 'DELETE', url: `/api/v2/users/${userId}/station` });
  }
  const response = await genesysClient.request({
    method: 'PUT',
    url: `/api/v2/users/${userId}/station/associatedstation/${phoneId}`,
    data: {}
  });
  recordAudit({ actor, action: 'user-assign-webrtc', resourceType: 'user', resourceId: userId, diff: { phoneId } });
  return response;
}
