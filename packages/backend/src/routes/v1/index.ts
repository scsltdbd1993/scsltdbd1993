import { Router } from 'express';
import { usersRouter } from './users.js';
import { phonesRouter } from './phones.js';
import { sitesRouter } from './sites.js';
import { templatesRouter } from './templates.js';
import { rolesRouter } from './roles.js';
import { clientsRouter } from './clients.js';
import { orgRouter } from './org.js';
import { auditRouter } from './audit.js';

export const v1Router = Router();

v1Router.use('/users', usersRouter);
v1Router.use('/phones', phonesRouter);
v1Router.use('/sites', sitesRouter);
v1Router.use('/templates', templatesRouter);
v1Router.use('/roles', rolesRouter);
v1Router.use('/clients', clientsRouter);
v1Router.use('/org', orgRouter);
v1Router.use('/audit', auditRouter);
