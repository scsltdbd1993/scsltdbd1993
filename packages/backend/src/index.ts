import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { env } from './config/env.js';
import { router } from './routes/router.js';
import { websocketHub } from './websocket/hub.js';
import { errorMiddleware } from './routes/error-middleware.js';

const app = express();
app.use(express.json({ limit: '5mb' }));
app.use(cors());
app.use(helmet({ contentSecurityPolicy: false }));

app.use('/api', router);
app.use(errorMiddleware);

const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

websocketHub.attach(wss);

server.listen(env.port, () => {
  console.log(`Backend listening on port ${env.port}`);
});
