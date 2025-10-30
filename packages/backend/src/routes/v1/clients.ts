import { Router } from 'express';
import { createOAuthClient, deleteOAuthClient, listOAuthClients, rotateOAuthClient } from '../../services/client-service.js';

export const clientsRouter = Router();

clientsRouter.get('/', async (_req, res) => {
  res.json(await listOAuthClients());
});

clientsRouter.post('/', async (req, res) => {
  res.json(await createOAuthClient(req.body));
});

clientsRouter.post('/:id/rotate', async (req, res) => {
  res.json(await rotateOAuthClient(req.params.id));
});

clientsRouter.delete('/:id', async (req, res) => {
  await deleteOAuthClient(req.params.id);
  res.status(204).send();
});
