import { Router } from 'express';
import { v1Router } from './v1/index.js';

export const router = Router();

router.use('/v1', v1Router);

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});
