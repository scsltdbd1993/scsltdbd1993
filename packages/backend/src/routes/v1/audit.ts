import { Router } from 'express';
import { listAudits } from '../../persistence/audit-repo.js';

export const auditRouter = Router();

auditRouter.get('/', (_req, res) => {
  res.json({ logs: listAudits() });
});
