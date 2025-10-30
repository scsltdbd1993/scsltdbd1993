import { Router } from 'express';
import { ensureEmployeeRole, fetchAllPermissions } from '../../services/role-service.js';

export const rolesRouter = Router();

rolesRouter.get('/permissions', async (_req, res) => {
  res.json(await fetchAllPermissions());
});

rolesRouter.post('/employee/ensure', async (req, res) => {
  const actor = req.headers['x-actor']?.toString() ?? 'system';
  const result = await ensureEmployeeRole(actor);
  res.json(result);
});
