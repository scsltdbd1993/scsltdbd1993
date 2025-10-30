import { Router } from 'express';
import { listPhones, listBasePhones, createPhone } from '../../services/phone-service.js';

export const phonesRouter = Router();

phonesRouter.get('/', async (_req, res) => {
  res.json(await listPhones());
});

phonesRouter.get('/base', async (_req, res) => {
  res.json(await listBasePhones());
});

phonesRouter.post('/', async (req, res) => {
  const result = await createPhone(req.body);
  res.json(result);
});
