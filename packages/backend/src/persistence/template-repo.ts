import { db } from './database.js';
import { templateIngestionResultSchema, type ExecutionPlan } from '@genesys-ops/shared';
import { nanoid } from 'nanoid';

export type TemplateRecord = {
  id: string;
  name: string;
  description?: string;
  plan: ExecutionPlan;
  createdAt: string;
};

export function saveTemplate(plan: ExecutionPlan, description?: string) {
  const id = plan.id || nanoid();
  const createdAt = new Date().toISOString();
  db.prepare(
    'INSERT OR REPLACE INTO templates (id, name, description, plan, created_at) VALUES (?, ?, ?, ?, ?)' 
  ).run(id, plan.name, description ?? null, JSON.stringify(plan), createdAt);
  return { id, createdAt };
}

export function listTemplates(): TemplateRecord[] {
  const rows = db.prepare('SELECT * FROM templates ORDER BY created_at DESC').all();
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? undefined,
    plan: templateIngestionResultSchema.shape.plan.parse(JSON.parse(row.plan)),
    createdAt: row.created_at
  }));
}

export function getTemplate(id: string): TemplateRecord | undefined {
  const row = db.prepare('SELECT * FROM templates WHERE id = ?').get(id);
  if (!row) return undefined;
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? undefined,
    plan: templateIngestionResultSchema.shape.plan.parse(JSON.parse(row.plan)),
    createdAt: row.created_at
  };
}
