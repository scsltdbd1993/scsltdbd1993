import { db } from './database.js';
import type { SignupLinkRecord } from '@genesys-ops/shared';

export function saveSignupLink(record: SignupLinkRecord) {
  db.prepare('INSERT OR REPLACE INTO signup_links (id, enabled, link, updated_at) VALUES (1, ?, ?, ?)').run(
    record.enabled ? 1 : 0,
    record.link ?? null,
    record.updatedAt
  );
}

export function getSignupLink(): SignupLinkRecord | undefined {
  const row = db.prepare('SELECT * FROM signup_links WHERE id = 1').get();
  if (!row) return undefined;
  return {
    enabled: row.enabled === 1,
    link: row.link ?? undefined,
    updatedAt: row.updated_at
  };
}
