import { genesysClient } from '../lib/genesys-client.js';
import { encryptSecret } from '../lib/crypto.js';
import { createCredential, deleteCredential, listCredentials, rotateCredential } from '../persistence/credential-repo.js';

export async function listOAuthClients() {
  const response = await genesysClient.request<{ entities: any[] }>({ method: 'GET', url: '/api/v2/oauth/clients' });
  const metadata = listCredentials();
  return { clients: response.entities, metadata };
}

export async function createOAuthClient(payload: { name: string; description?: string }) {
  const created = await genesysClient.request<{ id: string; name: string; authorizedGrantType: string; clientId: string; secret: string }>(
    {
      method: 'POST',
      url: '/api/v2/oauth/clients',
      data: {
        name: payload.name,
        description: payload.description,
        authorizedGrantType: 'CLIENT_CREDENTIALS'
      }
    }
  );
  const cipher = encryptSecret(created.secret);
  createCredential({ label: created.name, clientId: created.clientId, secretCipher: cipher });
  return { id: created.id };
}

export async function rotateOAuthClient(clientId: string) {
  const response = await genesysClient.request<{ clientId: string; secret: string }>(
    {
      method: 'POST',
      url: `/api/v2/oauth/clients/${clientId}/secret`,
      data: {}
    }
  );
  const cipher = encryptSecret(response.secret);
  const metadata = listCredentials().find((meta) => meta.clientId === response.clientId);
  if (metadata) {
    rotateCredential(metadata.id, cipher);
  } else {
    createCredential({ label: `Client ${clientId}`, clientId: response.clientId, secretCipher: cipher });
  }
  return { rotatedAt: new Date().toISOString() };
}

export async function deleteOAuthClient(clientId: string) {
  await genesysClient.request({ method: 'DELETE', url: `/api/v2/oauth/clients/${clientId}` });
  const metadata = listCredentials().find((meta) => meta.clientId === clientId);
  if (metadata) {
    deleteCredential(metadata.id);
  }
}
