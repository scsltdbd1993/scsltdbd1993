import { Router } from 'express';
import { listUsers, updateUserStatus, resetPassword, assignWebRtcPhone } from '../../services/user-service.js';

export const usersRouter = Router();

usersRouter.get('/', async (_req, res) => {
  const users = await listUsers();
  res.json(users);
});

usersRouter.post('/:id/status', async (req, res) => {
  const actor = req.headers['x-actor']?.toString() ?? 'system';
  const { state } = req.body;
  const result = await updateUserStatus(req.params.id, state, actor);
  res.json(result);
});

usersRouter.post('/:id/reset-password', async (req, res) => {
  const actor = req.headers['x-actor']?.toString() ?? 'system';
  const result = await resetPassword(req.params.id, actor);
  res.json(result);
});

usersRouter.post('/:id/webrtc/:phoneId', async (req, res) => {
  const actor = req.headers['x-actor']?.toString() ?? 'system';
  const result = await assignWebRtcPhone(req.params.id, req.params.phoneId, actor);
  res.json(result);
});
