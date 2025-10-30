import { Router } from 'express';
import { ensureTrunkEnabled, listSites, updateOutboundRoutes } from '../../services/site-service.js';

export const sitesRouter = Router();

sitesRouter.get('/', async (_req, res) => {
  res.json(await listSites());
});

sitesRouter.post('/:id/outbound', async (req, res) => {
  const actor = req.headers['x-actor']?.toString() ?? 'system';
  const result = await updateOutboundRoutes(req.params.id, actor);
  res.json(result);
});

sitesRouter.post('/trunks/:id/enable', async (req, res) => {
  const actor = req.headers['x-actor']?.toString() ?? 'system';
  res.json(await ensureTrunkEnabled(req.params.id, actor));
});
