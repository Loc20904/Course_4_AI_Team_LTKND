import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { PrismaClient } from '@prisma/client';
import { createApp } from '../src/app.js';

test('persists CRUD and rejects invalid requests without changing the record', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'studymatch-'));
  const url = 'file:' + join(directory, 'test.db').replaceAll('\\', '/');
  const migrate = fileURLToPath(new URL('../scripts/migrate.mjs', import.meta.url));
  execFileSync(process.execPath, [migrate], {
    env: { ...process.env, DATABASE_URL: url },
  });
  const db = new PrismaClient({ datasourceUrl: url });
  const server = createApp(db).listen(0, '127.0.0.1');
  t.after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
    await db.$disconnect();
    await rm(directory, { recursive: true, force: true });
  });
  await once(server, 'listening');
  const address = server.address();
  assert(address && typeof address !== 'string');
  const origin = 'http://127.0.0.1:' + address.port;
  const base = origin + '/api/study-sessions';

  await t.test('reports database readiness and sets response safety headers', async () => {
    const response = await fetch(origin + '/health');
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok' });
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
  });
  await t.test('reports unavailable when SQLite cannot open the configured path', async () => {
    const unavailable = new PrismaClient({ datasourceUrl: url + '/missing.db' });
    const probe = createApp(unavailable).listen(0, '127.0.0.1');
    try {
      await once(probe, 'listening');
      const address = probe.address();
      assert(address && typeof address !== 'string');
      const response = await fetch('http://127.0.0.1:' + address.port + '/health');
      assert.equal(response.status, 503);
      assert.deepEqual(await response.json(), { status: 'unavailable' });
    } finally {
      await new Promise<void>((resolve) => probe.close(() => resolve()));
      await unavailable.$disconnect();
    }
  });

  const payload = {
    title: 'Arrays practice',
    courseCode: 'pro192',
    startsAt: '2026-12-10T09:00:00+07:00',
    format: 'ON_CAMPUS',
    location: 'Room 301',
  };
  function write(method: string, path: string, body: object) {
    return fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  assert.deepEqual(await (await fetch(base)).json(), []);
  const rejected = await write('POST', '', { ...payload, title: '   ' });
  assert.equal(rejected.status, 400);
  assert.deepEqual(await rejected.json(), { error: 'Title is required' });
  assert.equal(await db.studySession.count(), 0);

  const created = await write('POST', '', payload);
  assert.equal(created.status, 201);
  const session = await created.json();
  const path = '/' + session.id;
  assert.equal(session.courseCode, 'PRO192');
  assert.equal(session.startsAt, '2026-12-10T02:00:00.000Z');
  assert.equal((await (await fetch(base + path)).json()).location, 'Room 301');

  const earlier = await write('POST', '', {
    ...payload,
    startsAt: '2026-12-09T09:00:00+07:00',
    courseCode: 'CSD201',
    format: 'ONLINE',
    location: 'https://example.com/study',
  });
  assert.equal(earlier.status, 201);
  const online = await earlier.json();
  const list = await (await fetch(base)).json();
  assert.deepEqual(list.map((entry: { id: number }) => entry.id), [online.id, session.id]);

  await t.test('filters by a normalized course code and validates the query', async () => {
    const response = await fetch(base + '?courseCode=pro192');
    assert.equal(response.status, 200);
    const matches = await response.json();
    assert.deepEqual(matches.map((entry: { id: number }) => entry.id), [session.id]);
    assert.equal((await fetch(base + '?courseCode=PRO')).status, 400);
  });

  await t.test('stores review topics and progress only in the owning session', async () => {
    assert.deepEqual(session.checklist, []);
    assert.equal((await write('POST', path + '/checklist', { topic: '  ' })).status, 400);
    assert.equal((await write('POST', '/2147483647/checklist', { topic: 'Arrays' })).status, 404);
    const added = await write('POST', path + '/checklist', { topic: '  Arrays  ' });
    assert.equal(added.status, 201);
    const item = await added.json();
    assert.equal(item.topic, 'Arrays');
    assert.equal(item.completed, false);
    assert.equal((await write('PATCH', '/' + online.id + '/checklist/' + item.id, { completed: true })).status, 404);
    assert.equal((await write('PATCH', path + '/checklist/' + item.id, { completed: 'true' })).status, 400);
    assert.equal((await write('PATCH', path + '/checklist/' + item.id, { completed: true })).status, 204);
    const detail = await (await fetch(base + path)).json();
    assert.deepEqual(detail.checklist, [{ ...item, completed: true }]);
  });

  const invalidUpdate = await write('PUT', path, { ...payload, courseCode: 'PRO' });
  assert.equal(invalidUpdate.status, 400);
  assert.equal(typeof (await invalidUpdate.json()).error, 'string');
  assert.equal((await db.studySession.findUnique({ where: { id: session.id } }))?.title, payload.title);

  const updated = await write('PUT', path, { ...payload, title: 'Java practice' });
  assert.equal(updated.status, 200);
  const updatedSession = await updated.json();
  assert.equal(updatedSession.id, session.id);
  assert.equal(updatedSession.checklist[0]?.completed, true);
  assert.equal((await (await fetch(base + path)).json()).title, 'Java practice');

  assert.equal((await fetch(base + path, { method: 'DELETE' })).status, 204);
  assert.equal((await fetch(base + path)).status, 404);
  assert.equal(await db.checklistItem.count(), 0);
  assert.equal(await db.studySession.count(), 1);
  assert.equal((await fetch(base + '/invalid')).status, 400);
});
