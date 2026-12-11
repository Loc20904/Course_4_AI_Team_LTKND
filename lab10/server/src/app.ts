import type { PrismaClient } from '@prisma/client';
import express, { type ErrorRequestHandler } from 'express';
import { studySessionRoutes } from './routes/study-sessions.js';

export function createApp(db: PrismaClient) {
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    const started = performance.now();
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.once('finish', () => {
      console.log(JSON.stringify({
        event: 'http_request',
        method: req.method,
        status: res.statusCode,
        durationMs: Math.round(performance.now() - started),
      }));
    });
    next();
  });
  app.get('/health', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      await db.$queryRaw`SELECT 1`;
      res.json({ status: 'ok' });
    } catch {
      res.status(503).json({ status: 'unavailable' });
    }
  });
  app.use(express.json({ limit: '16kb' }));
  app.use('/api/study-sessions', studySessionRoutes(db));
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
    console.error(JSON.stringify({ event: 'request_failed' }));
    res.status(500).json({ error: 'Unable to complete the request' });
  };

  app.use(handleError);
  return app;
}
