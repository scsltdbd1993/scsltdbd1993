import { db } from './database.js';
import { nanoid } from 'nanoid';
import type { AuditLogEntry } from '@genesys-ops/shared';

export function recordAudit(entry: Omit<AuditLogEntry, 'id' | 'createdAt'> & { createdAt?: string }) {
  const id = nanoid();
  const createdAt = entry.createdAt ?? new Date().toISOString();
  db.prepare(
    'INSERT INTO audit_logs (id, actor, action, resource_type, resource_id, diff, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, entry.actor, entry.action, entry.resourceType, entry.resourceId ?? null, JSON.stringify(entry.diff ?? {}), createdAt);
  return id;
}

export function listAudits(limit = 200): AuditLogEntry[] {
  const rows = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?').all(limit);
  return rows.map((row) => ({
    id: row.id,
    actor: row.actor,
    action: row.action,
    resourceType: row.resource_type,
    resourceId: row.resource_id ?? null,
    diff: JSON.parse(row.diff),
    createdAt: row.created_at
  }));
}
