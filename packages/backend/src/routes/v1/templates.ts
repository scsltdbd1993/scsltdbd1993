import { Router } from 'express';
import { ingestTemplate } from '../../services/template-service.js';
import { runExecutionPlan } from '../../services/template-runner.js';
import { saveTemplate, listTemplates, getTemplate } from '../../persistence/template-repo.js';
import { templateIngestionResultSchema } from '@genesys-ops/shared';

export const templatesRouter = Router();

templatesRouter.get('/', (_req, res) => {
  res.json({ templates: listTemplates() });
});

templatesRouter.post('/ingest', async (req, res) => {
  const ingestion = await ingestTemplate(req.body, { name: req.body.name, description: req.body.description });
  templateIngestionResultSchema.parse(ingestion);
  saveTemplate(ingestion.plan, req.body.description);
  res.json(ingestion);
});

templatesRouter.post('/:id/run', async (req, res) => {
  const template = getTemplate(req.params.id);
  if (!template) {
    return res.status(404).json({ message: 'Template not found' });
  }
  const actor = req.headers['x-actor']?.toString() ?? 'system';
  const results = await runExecutionPlan(template.plan, actor, { substitutions: req.body?.substitutions });
  res.json({ results });
});
