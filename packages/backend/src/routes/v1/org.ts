import { Router } from 'express';
import { ensureSignupEnabled, fetchOrgSettings, readSignupLink } from '../../services/org-service.js';

export const orgRouter = Router();

orgRouter.get('/settings', async (_req, res) => {
  res.json(await fetchOrgSettings());
});

orgRouter.post('/signup/ensure', async (_req, res) => {
  const record = await ensureSignupEnabled();
  res.json(record);
});

orgRouter.get('/signup', (_req, res) => {
  const record = readSignupLink();
  res.json(record ?? { enabled: false });
});
