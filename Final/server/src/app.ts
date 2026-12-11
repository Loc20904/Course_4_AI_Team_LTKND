import type { PrismaClient } from '@prisma/client';
import express, { type ErrorRequestHandler } from 'express';
import { authRoutes } from './auth.js';
import { studySessionRoutes } from './routes/study-sessions.js';
import type { SuggestTopics } from './suggestions.js';

export function createApp(db: PrismaClient, options: {
  secureCookies?: boolean;
  suggestTopics?: SuggestTopics;
  staticDir?: string;
  trustProxy?: boolean;
  logRequests?: boolean;
} = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (options.trustProxy) app.set('trust proxy', 1);
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    if (options.logRequests) {
      const start = Date.now();
      res.on('finish', () => console.log(JSON.stringify({
        method: req.method, status: res.statusCode, durationMs: Date.now() - start,
      })));
    }
    next();
  });
  app.use(express.json({ limit: '16kb' }));
  app.get('/health', async (_req, res) => {
    try {
      await db.studySession.findFirst({ select: { id: true } });
      res.json({ status: 'ok', db: 'ok' });
    } catch {
      res.status(503).json({ status: 'unavailable', db: 'unavailable' });
    }
  });
  app.use('/api/auth', authRoutes(db, options.secureCookies ?? false));
  app.use('/api/study-sessions', studySessionRoutes(db, options.suggestTopics));
  if (options.staticDir) app.use(express.static(options.staticDir, { dotfiles: 'deny' }));
  app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }
    if (error instanceof SyntaxError && 'status' in error && error.status === 400) {
      res.status(400).json({ error: 'Invalid JSON body' });
      return;
    }
    if (error instanceof Error && 'status' in error && error.status === 413) {
      res.status(413).json({ error: 'Request body is too large' });
      return;
    }
    console.error(error instanceof Error ? error.name : 'Unhandled error');
    res.status(500).json({ error: 'Unable to complete the request' });
  };

  app.use(handleError);
  return app;
}
