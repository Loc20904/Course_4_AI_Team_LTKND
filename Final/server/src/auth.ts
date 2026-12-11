import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Prisma, type PrismaClient } from '@prisma/client';
import { Router, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';

const deriveKey = promisify(scrypt);
const cookieName = 'studymatch_session';
const lifetime = 7 * 24 * 60 * 60 * 1000;
const credentials = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(8).max(128),
});
const publicUser = { id: true, email: true } as const;

function tokenHash(req: Request) {
  const token = req.headers.cookie?.match(/(?:^|;\s*)studymatch_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  return token ? createHash('sha256').update(token).digest('hex') : null;
}

export async function currentUser(db: PrismaClient, req: Request) {
  const hash = tokenHash(req);
  if (!hash) return null;
  const session = await db.loginSession.findUnique({
    where: { tokenHash: hash, expiresAt: { gt: new Date() } },
    select: { user: { select: publicUser } },
  });
  return session?.user ?? null;
}

export function authRoutes(db: PrismaClient, secureCookies: boolean) {
  const router = Router();
  const options = { httpOnly: true, sameSite: 'lax' as const, secure: secureCookies, path: '/' };
  const limit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many sign-in or sign-up attempts. Try again later.' },
  });

  async function startSession(req: Request, res: Response, user: { id: number; email: string }, status: number) {
    const token = randomBytes(32).toString('hex');
    const previous = tokenHash(req);
    await db.$transaction([
      db.loginSession.deleteMany({
        where: { OR: [{ expiresAt: { lte: new Date() } }, ...(previous ? [{ tokenHash: previous }] : [])] },
      }),
      db.loginSession.create({
        data: {
          tokenHash: createHash('sha256').update(token).digest('hex'),
          userId: user.id,
          expiresAt: new Date(Date.now() + lifetime),
        },
      }),
    ]);
    res.cookie(cookieName, token, { ...options, maxAge: lifetime }).status(status).json({ user });
  }

  router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  router.get('/me', async (req, res) => {
    res.json({ user: await currentUser(db, req) });
  });
  router.post('/register', limit, async (req, res) => {
    const input = credentials.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: 'Enter a valid email and a password with 8–128 characters.' });
      return;
    }
    const { email, password } = input.data;
    const salt = randomBytes(16).toString('hex');
    const key = await deriveKey(password, salt, 64) as Buffer;
    try {
      const user = await db.user.create({
        data: { email, passwordHash: salt + ':' + key.toString('hex') },
        select: publicUser,
      });
      await startSession(req, res, user, 201);
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') throw error;
      res.status(409).json({ error: 'Unable to register this email. Try signing in.' });
    }
  });
  router.post('/login', limit, async (req, res) => {
    const input = credentials.safeParse(req.body);
    if (!input.success) {
      res.status(401).json({ error: 'Incorrect email or password.' });
      return;
    }
    const user = await db.user.findUnique({ where: { email: input.data.email } });
    const [salt, storedKey] = user?.passwordHash.split(':') ?? ['no-user', '00'.repeat(64)];
    const key = await deriveKey(input.data.password, salt, 64) as Buffer;
    const matches = timingSafeEqual(key, Buffer.from(storedKey, 'hex'));
    if (!user || !matches) {
      res.status(401).json({ error: 'Incorrect email or password.' });
      return;
    }
    await startSession(req, res, { id: user.id, email: user.email }, 200);
  });
  router.delete('/logout', async (req, res) => {
    const hash = tokenHash(req);
    if (hash) await db.loginSession.deleteMany({ where: { tokenHash: hash } });
    res.clearCookie(cookieName, options).status(204).end();
  });
  return router;
}
