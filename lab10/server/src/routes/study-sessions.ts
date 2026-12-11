import { Prisma, type PrismaClient } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';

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

const courseQuery = z.string().trim().toUpperCase()
  .regex(/^[A-Z]{3}[0-9]{3}$/, 'Use a course code like PRO192').optional();

const sessionId = z.string().regex(/^[1-9][0-9]*$/)
  .transform(Number).pipe(z.number().int().max(2147483647));

const topicInput = z.object({ topic: z.string().trim().min(1, 'Topic is required').max(120) });
const progressInput = z.object({ completed: z.boolean() });
const withChecklist = { checklist: { orderBy: { id: 'asc' } } } satisfies Prisma.StudySessionInclude;

export function studySessionRoutes(db: PrismaClient) {
  const router = Router();

  router.param('id', (req, res, next) => {
    if (!sessionId.safeParse(req.params.id).success) {
      res.status(400).json({ error: 'Invalid session ID' });
      return;
    }
    next();
  });

  router.get('/', async (req, res) => {
    const course = courseQuery.safeParse(req.query.courseCode);
    if (!course.success) {
      res.status(400).json({ error: 'Use a course code like PRO192' });
      return;
    }
    res.json(await db.studySession.findMany({
      where: course.data ? { courseCode: course.data } : {},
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

  router.post('/:id/checklist', async (req, res) => {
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

  router.patch('/:id/checklist/:itemId', async (req, res) => {
    const itemId = sessionId.safeParse(req.params.itemId);
    const input = progressInput.safeParse(req.body);
    if (!itemId.success || !input.success) {
      res.status(400).json({ error: 'Use a valid checklist item ID and completion status' });
      return;
    }
    const update = await db.checklistItem.updateMany({
      where: { id: itemId.data, sessionId: Number(req.params.id) },
      data: input.data,
    });
    if (update.count === 0) {
      res.status(404).json({ error: 'Checklist item not found in this session' });
      return;
    }
    res.status(204).end();
  });

  router.post('/', async (req, res) => {
    const input = sessionInput.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: input.error.issues[0].message });
      return;
    }
    const session = await db.studySession.create({
      data: { ...input.data, startsAt: new Date(input.data.startsAt) },
      include: withChecklist,
    });
    res.location('/api/study-sessions/' + session.id).status(201).json(session);
  });

  router.put('/:id', async (req, res) => {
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

  router.delete('/:id', async (req, res) => {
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
