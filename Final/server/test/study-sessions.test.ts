import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import request, { type Response as HttpResponse } from 'supertest';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { createApp } from '../src/app.js';
import { openAiSuggestions, type SuggestTopics } from '../src/suggestions.js';

const credentials = { email: 'host@example.test', password: 'demo-password-2026' };
const draft = {
  title: 'Arrays practice',
  courseCode: 'pro192',
  startsAt: '2026-12-10T09:00:00+07:00',
  format: 'ON_CAMPUS',
  location: 'Room 301',
};

describe.sequential('StudyMatch HTTP API with an isolated SQLite database', () => {
  let directory: string;
  let db: PrismaClient;
  let app: ReturnType<typeof createApp>;
  let suggestionInput: Parameters<SuggestTopics>[0] | undefined;
  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'studymatch-'));
    const databaseUrl = 'file:' + join(directory, 'test.db').replaceAll('\\', '/');
    const migrate = fileURLToPath(new URL('../scripts/migrate.mjs', import.meta.url));
    execFileSync(process.execPath, [migrate], { env: { ...process.env, DATABASE_URL: databaseUrl } });
    db = new PrismaClient({ datasourceUrl: databaseUrl });
    app = createApp(db, {
      suggestTopics: async (input) => {
        suggestionInput = input;
        if (input.goal === 'simulate failure') throw new Error('test provider unavailable');
        return ['Mảng một chiều', 'Vòng lặp'];
      },
    });
  });
  afterAll(async () => {
    await db?.$disconnect();
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  function call(path: string, method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET', body?: object, cookie?: string) {
    const verb = method.toLowerCase() as 'get' | 'post' | 'put' | 'patch' | 'delete';
    const query = request(app)[verb](path);
    if (cookie) query.set('Cookie', cookie);
    if (body) query.send(body);
    return query;
  }
  function getCookie(response: HttpResponse) {
    const cookie: string | undefined = response.headers['set-cookie']?.[0];
    assert(cookie?.includes('HttpOnly') && cookie.includes('SameSite=Lax'));
    return cookie.split(';')[0];
  }

  const sessions = '/api/study-sessions';
  const auth = '/api/auth';
  let owner = '';
  let other = '';
  let sharedSession = '';
  let ownedSession = '';
  let topic = '';

  test('health check passes and guests can browse', async () => {
    assert.deepEqual((await call('/health')).body, { status: 'ok', db: 'ok' });
    assert.deepEqual((await call(sessions)).body, []);
    assert.deepEqual((await call(auth + '/me')).body, { user: null });
    assert.equal((await call(sessions, 'POST', draft)).status, 401);
  });

  test('register normalizes email, hashes password and starts a session', async () => {
    const response = await call(auth + '/register', 'POST', { ...credentials, email: 'HOST@example.test' });
    assert.equal(response.status, 201);
    owner = getCookie(response);
    const { user } = response.body;
    assert.deepEqual(Object.keys(user).sort(), ['email', 'id']);
    assert.equal(user.email, credentials.email);
    assert.notEqual((await db.user.findUniqueOrThrow({ where: { id: user.id } })).passwordHash, credentials.password);
    assert.deepEqual((await call(auth + '/me', 'GET', undefined, owner)).body, { user });
    assert.equal((await call(auth + '/register', 'POST', credentials)).status, 409);
  });

  test('login rejects an invalid password and rotates the cookie', async () => {
    assert.equal((await call(auth + '/login', 'POST', { ...credentials, password: 'wrong-password' })).status, 401);
    const response = await call(auth + '/login', 'POST', credentials, owner);
    assert.equal(response.status, 200);
    const next = getCookie(response);
    assert.notEqual(next, owner);
    assert.deepEqual((await call(auth + '/me', 'GET', undefined, owner)).body, { user: null });
    owner = next;
    other = getCookie(await call(auth + '/register', 'POST', { ...credentials, email: 'visitor@example.test' }));
  });

  test('owner creates a session and invalid input leaves the schedule unchanged', async () => {
    const rejected = await call(sessions, 'POST', { ...draft, title: '   ' }, owner);
    assert.equal(rejected.status, 400);
    assert.deepEqual(rejected.body, { error: 'Title is required' });
    const response = await call(sessions, 'POST', draft, owner);
    assert.equal(response.status, 201);
    const session = response.body;
    assert.equal(session.courseCode, 'PRO192');
    assert.equal(session.startsAt, '2026-12-10T02:00:00.000Z');
    sharedSession = sessions + '/' + session.id;
  });

  test('visitors can view sessions but cannot change the session or checklist', async () => {
    assert.equal((await call(sharedSession)).status, 200);
    assert.equal((await call(sharedSession, 'PUT', draft)).status, 401);
    assert.equal((await call(sharedSession, 'PUT', draft, other)).status, 403);
    assert.equal((await call(sharedSession, 'DELETE', undefined, other)).status, 403);
    assert.equal((await call(sharedSession + '/checklist', 'POST', { topic: 'Arrays' }, other)).status, 403);
    assert.equal((await call(sharedSession + '/suggestions', 'POST', { goal: 'Arrays' }, other)).status, 403);
  });

  test('schedule is ordered and old ownerless records remain read-only', async () => {
    const previous = await db.studySession.create({
      data: { ...draft, format: 'ON_CAMPUS', startsAt: new Date('2026-12-09T02:00:00Z') },
    });
    const list = (await call(sessions)).body;
    assert.equal(list[0].id, previous.id);
    assert.equal(list[0].ownerId, null);
    assert.equal((await call(sessions + '/' + previous.id, 'DELETE', undefined, owner)).status, 403);
    const response = await call(sessions, 'POST', { ...draft, title: 'Second session' }, owner);
    ownedSession = sessions + '/' + (response.body).id;
  });

  test('owner adds, reads, renames and completes a checklist topic', async () => {
    const path = sharedSession + '/checklist';
    assert.equal((await call(path, 'POST', { topic: '  ' }, owner)).status, 400);
    const response = await call(path, 'POST', { topic: ' Arrays ' }, owner);
    assert.equal(response.status, 201);
    const item = response.body;
    assert.equal(item.topic, 'Arrays');
    topic = path + '/' + item.id;
    assert.equal((await call(topic, 'PATCH', {}, owner)).status, 400);
    assert.equal((await call(topic, 'PATCH', { topic: 'Java arrays' }, owner)).status, 204);
    assert.equal((await call(topic, 'PATCH', { completed: true }, owner)).status, 204);
    const detail = (await call(sharedSession)).body;
    assert.deepEqual(detail.checklist, [{ ...item, topic: 'Java arrays', completed: true }]);
  });

  test('checklist mutations are scoped to the parent and require its owner', async () => {
    const wrongParent = ownedSession + '/checklist/' + topic.split('/').at(-1);
    assert.equal((await call(wrongParent, 'PATCH', { completed: false }, owner)).status, 404);
    assert.equal((await call(wrongParent, 'DELETE', undefined, owner)).status, 404);
    assert.equal((await call(topic, 'PATCH', { completed: false }, other)).status, 403);
    assert.equal((await call(topic, 'DELETE', undefined, other)).status, 403);
    assert.equal((await call(topic, 'DELETE', undefined, owner)).status, 204);
    assert.deepEqual((await call(sharedSession)).body.checklist, []);
  });

  test('AI suggestions use course context, enforce cooldown and wait for approval before saving', async () => {
    const path = sharedSession + '/suggestions';
    assert.equal((await call(path, 'POST', { goal: '  ' }, owner)).status, 400);
    const response = await call(path, 'POST', { goal: ' Luyện mảng ' }, owner);
    assert.equal(response.status, 200);
    assert.deepEqual(response.body, { topics: ['Mảng một chiều', 'Vòng lặp'] });
    assert.deepEqual(suggestionInput, { courseCode: 'PRO192', title: draft.title, goal: 'Luyện mảng' });
    assert.deepEqual((await call(sharedSession)).body.checklist, []);
    assert.equal((await call(path, 'POST', { goal: 'Try again' }, owner)).status, 429);
    await db.user.update({ where: { email: credentials.email }, data: { lastSuggested: null } });
    const failed = await call(path, 'POST', { goal: 'simulate failure' }, owner);
    assert.equal(failed.status, 502);
    assert.doesNotMatch(failed.text, /test provider/);
  });

  test('missing AI key leaves manual checklist creation available', async () => {
    const response = await request(createApp(db)).post(sharedSession + '/suggestions')
      .set('Cookie', owner).send({ goal: 'Arrays' });
    assert.equal(response.status, 503);
    assert.match(response.body.error, /add topics manually/i);
    const manual = await call(sharedSession + '/checklist', 'POST', { topic: 'Manual topic' }, owner);
    assert.equal(manual.status, 201);
    assert.equal((await call(sharedSession + '/checklist/' + manual.body.id, 'DELETE', undefined, owner)).status, 204);
  });

  test('editing preserves the checklist, deleting the session removes it, logout revokes access', async () => {
    await call(sharedSession + '/checklist', 'POST', { topic: 'Saved topic' }, owner);
    assert.equal((await call(sharedSession, 'PUT', { ...draft, courseCode: 'PRO' }, owner)).status, 400);
    const response = await call(sharedSession, 'PUT', { ...draft, title: 'Updated Java session' }, owner);
    const item = (response.body).checklist[0];
    assert.equal(item.topic, 'Saved topic');
    assert.equal((await call(sharedSession, 'DELETE', undefined, owner)).status, 204);
    assert.equal((await call(sharedSession)).status, 404);
    assert.equal(await db.checklistItem.findUnique({ where: { id: item.id } }), null);
    assert.equal((await call(auth + '/logout', 'DELETE', undefined, owner)).status, 204);
    assert.equal((await call(ownedSession, 'DELETE', undefined, owner)).status, 401);
  });
});

test('OpenAI adapter sends structured input and rejects malformed output', async () => {
  const input = { courseCode: 'PRO192', title: 'Arrays', goal: 'Practice iteration' };
  const suggest = openAiSuggestions('test-key', 'test-model', async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    const body = JSON.parse(String(options?.body));
    assert.equal(body.store, false);
    assert.equal(body.text.format.type, 'json_schema');
    assert.deepEqual(JSON.parse(body.input), input);
    return Response.json({
      status: 'completed',
      output: [{ type: 'message', content: [{ type: 'output_text', text: '{"topics":["Loops","Loops","Arrays"]}' }] }],
    });
  });
  assert.deepEqual(await suggest(input), ['Loops', 'Arrays']);
  const malformed = openAiSuggestions('test-key', 'test-model', async () => Response.json({ status: 'incomplete' }));
  await assert.rejects(() => malformed(input), /did not return suggestions/);
});
