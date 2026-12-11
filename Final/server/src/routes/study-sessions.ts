import { Prisma, type PrismaClient } from '@prisma/client';
import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { currentUser } from '../auth.js';
import type { SuggestTopics } from '../suggestions.js';

const sessionInput = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  courseCode: z.string().trim().toUpperCase()
    .regex(/^[A-Z]{3}[0-9]{3}$/, 'Use a course code like PRO192'),
  startsAt: z.iso.datetime({ offset: true }),
  format: z.enum(['ONLINE', 'ON_CAMPUS']),
  location: z.string().trim().min(1, 'Location is required').max(500),
}).refine(({ format, location }) => {
  return format === 'ON_CAMPUS' || z.url({ protocol: /^https?$/ }).safeParse(location).success;
}, { message: 'Enter an HTTP or HTTPS meeting URL', path: ['location'] });

const sessionId = z.string().regex(/^[1-9][0-9]*$/)
  .transform(Number).pipe(z.number().int().max(2147483647));

const topicInput = z.object({ topic: z.string().trim().min(1, 'Topic is required').max(120) });
const checklistUpdate = topicInput.extend({ completed: z.boolean() }).partial()
  .refine(({ topic, completed }) => topic !== undefined || completed !== undefined, 'Enter a topic or completion status');
const goalInput = z.object({ goal: z.string().trim().min(1, 'Enter a review goal').max(300) });
const withChecklist = { checklist: { orderBy: { id: 'asc' } } } satisfies Prisma.StudySessionInclude;

export function studySessionRoutes(db: PrismaClient, suggestTopics?: SuggestTopics) {
  const router = Router();

  const requireAccount: RequestHandler = async (req, res, next) => {
    const user = await currentUser(db, req);
    if (!user) {
      res.status(401).json({ error: 'Sign in to make changes.' });
      return;
    }
    res.locals.userId = user.id;
    next();
  };

  const requireOwner: RequestHandler = async (req, res, next) => {
    const session = await db.studySession.findUniqueOrThrow({ where: { id: Number(req.params.id) } });
    if (session.ownerId !== res.locals.userId) {
      res.status(403).json({ error: 'Only the session owner can make changes.' });
      return;
    }
    res.locals.studySession = session;
    next();
  };

  router.param('id', (req, res, next) => {
    if (!sessionId.safeParse(req.params.id).success) {
      res.status(400).json({ error: 'Invalid session ID' });
      return;
    }
    next();
  });
  router.param('itemId', (req, res, next) => {
    if (!sessionId.safeParse(req.params.itemId).success) {
      res.status(400).json({ error: 'Invalid checklist item ID' });
      return;
    }
    next();
  });

  router.get('/', async (_req, res) => {
    res.json(await db.studySession.findMany({
      orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
    }));
  });

  router.get('/:id', async (req, res) => {
    const session = await db.studySession.findUniqueOrThrow({
      where: { id: Number(req.params.id) },
      include: withChecklist,
    });
    res.json(session);
  });

  router.post('/:id/checklist', requireAccount, requireOwner, async (req, res) => {
    const input = topicInput.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: input.error.issues[0].message });
      return;
    }
    const item = await db.checklistItem.create({
      data: { ...input.data, session: { connect: { id: Number(req.params.id) } } },
    });
    res.status(201).json(item);
  });

  router.patch('/:id/checklist/:itemId', requireAccount, requireOwner, async (req, res) => {
    const input = checklistUpdate.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: input.error.issues[0].message });
      return;
    }
    const update = await db.checklistItem.updateMany({
      where: { id: Number(req.params.itemId), sessionId: Number(req.params.id) },
      data: input.data,
    });
    if (update.count === 0) {
      res.status(404).json({ error: 'Checklist item not found in this session' });
      return;
    }
    res.status(204).end();
  });

  router.delete('/:id/checklist/:itemId', requireAccount, requireOwner, async (req, res) => {
    const deleted = await db.checklistItem.deleteMany({
      where: { id: Number(req.params.itemId), sessionId: Number(req.params.id) },
    });
    if (deleted.count === 0) {
      res.status(404).json({ error: 'Checklist item not found in this session' });
      return;
    }
    res.status(204).end();
  });

  router.post('/:id/suggestions', requireAccount, requireOwner, async (req, res) => {
    const input = goalInput.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: input.error.issues[0].message });
      return;
    }
    if (!suggestTopics) {
      res.status(503).json({ error: 'AI is not configured. You can still add topics manually.' });
      return;
    }
    const now = new Date();
    const rateLimit = await db.user.updateMany({
      where: {
        id: res.locals.userId,
        OR: [{ lastSuggested: null }, { lastSuggested: { lt: new Date(now.getTime() - 30_000) } }],
      },
      data: { lastSuggested: now },
    });
    if (rateLimit.count === 0) {
      res.set('Retry-After', '30').status(429).json({ error: 'Wait 30 seconds between AI requests.' });
      return;
    }
    const { courseCode, title } = res.locals.studySession;
    try {
      const topics = await suggestTopics({ courseCode, title, goal: input.data.goal });
      res.json({ topics });
    } catch {
      res.status(502).json({ error: 'AI could not suggest topics. Try again later or add a topic manually.' });
    }
  });

  router.post('/', requireAccount, async (req, res) => {
    const input = sessionInput.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: input.error.issues[0].message });
      return;
    }
    const session = await db.studySession.create({
      data: { ...input.data, ownerId: res.locals.userId, startsAt: new Date(input.data.startsAt) },
      include: withChecklist,
    });
    res.location('/api/study-sessions/' + session.id).status(201).json(session);
  });

  router.put('/:id', requireAccount, requireOwner, async (req, res) => {
    const input = sessionInput.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: input.error.issues[0].message });
      return;
    }
    const session = await db.studySession.update({
      where: { id: Number(req.params.id) },
      data: { ...input.data, startsAt: new Date(input.data.startsAt) },
      include: withChecklist,
    });
    res.json(session);
  });

  router.delete('/:id', requireAccount, requireOwner, async (req, res) => {
    await db.studySession.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  });

  router.use((error: unknown, _req: unknown, res: import('express').Response, next: import('express').NextFunction) => {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      res.status(404).json({ error: 'Study session not found' });
      return;
    }
    next(error);
  });

  return router;
}
