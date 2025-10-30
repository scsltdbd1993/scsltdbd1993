import { db } from './database.js';
import { nanoid } from 'nanoid';
import type { CredentialMetadata } from '@genesys-ops/shared';

export function createCredential(record: { label: string; clientId: string; secretCipher: string }) {
  const id = nanoid();
  const createdAt = new Date().toISOString();
  db.prepare(
    'INSERT INTO credentials (id, label, client_id, secret_cipher, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(id, record.label, record.clientId, record.secretCipher, createdAt);
  return { id, createdAt };
}

export function listCredentials(): CredentialMetadata[] {
  const rows = db.prepare('SELECT * FROM credentials ORDER BY created_at DESC').all();
  return rows.map((row) => ({
    id: row.id,
    clientId: row.client_id,
    label: row.label,
    createdAt: row.created_at,
    rotatedAt: row.rotated_at ?? null
  }));
}

export function rotateCredential(id: string, secretCipher: string) {
  const rotatedAt = new Date().toISOString();
  db.prepare('UPDATE credentials SET secret_cipher = ?, rotated_at = ? WHERE id = ?').run(secretCipher, rotatedAt, id);
  return rotatedAt;
}

export function deleteCredential(id: string) {
  db.prepare('DELETE FROM credentials WHERE id = ?').run(id);
}
