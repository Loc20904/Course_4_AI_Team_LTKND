import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { PrismaClient } from '@prisma/client';
import { expect, test } from '@playwright/test';
import { createApp } from '../server/dist/app.js';

let directory: string;
let db: PrismaClient | undefined;
let server: Server | undefined;
let origin: string;

test.beforeAll(async () => {
  directory = await mkdtemp(join(tmpdir(), 'studymatch-e2e-'));
  const databaseUrl = 'file:' + join(directory, 'test.db').replaceAll('\\', '/');
  execFileSync(process.execPath, ['scripts/migrate.mjs'], {
    cwd: resolve('server'),
    env: { ...process.env, DATABASE_URL: databaseUrl },
  });
  db = new PrismaClient({ datasourceUrl: databaseUrl });
  server = createApp(db, {
    staticDir: resolve('client/dist'),
    suggestTopics: async () => ['Mảng hai chiều'],
  }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Missing test server address');
  origin = 'http://127.0.0.1:' + address.port;
});

test.afterAll(async () => {
  if (server?.listening) {
    server.close();
    await once(server, 'close');
  }
  await db?.$disconnect();
  if (directory) await rm(directory, { recursive: true, force: true });
});

test('owner manages topics and approves an AI suggestion, other accounts can only view', async ({ page, browser }) => {
  const email = 'host@example.test';
  const password = 'study-demo-2026';
  const title = 'Ôn thi Java';
  await page.goto(origin);
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Register' }).click();
  await expect(page.getByText(email)).toBeVisible();

  await page.getByLabel('Title', { exact: true }).fill(title);
  await page.getByLabel('Course code').fill('PRO192');
  await page.getByLabel('Start time (local)').fill('2026-12-17T09:00');
  await page.getByLabel('Room or meeting point').fill('Phòng 301');
  await page.getByRole('button', { name: 'Create session' }).click();
  await page.getByRole('button', { name: 'View', exact: true }).click();
  await page.getByLabel('Review topic').fill('Mảng');
  await page.getByRole('button', { name: 'Add topic', exact: true }).click();
  await page.getByRole('button', { name: 'Rename topic' }).click();
  await page.getByLabel('Topic name').fill('Mảng một chiều');
  await page.getByRole('button', { name: 'Save topic' }).click();
  await page.getByRole('checkbox', { name: 'Mảng một chiều' }).click();
  await expect(page.getByText('1 of 1 topics complete')).toBeVisible();

  await page.getByLabel('Review goal').fill('Luyện mảng và vòng lặp');
  await page.getByRole('button', { name: 'Suggest topics with AI' }).click();
  await expect(page.getByText('Mảng hai chiều', { exact: true })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Mảng hai chiều' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Add to checklist' }).click();
  await expect(page.getByText('1 of 2 topics complete')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'View', exact: true }).click();
  await expect(page.getByRole('checkbox', { name: 'Mảng một chiều' })).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  if (process.env.STUDYMATCH_SCREENSHOT) {
    await page.setViewportSize({ width: 1120, height: 980 });
    await page.screenshot({ path: process.env.STUDYMATCH_SCREENSHOT, fullPage: true });
    await page.setViewportSize({ width: 375, height: 812 });
  }

  const visitor = await browser.newContext();
  try {
    const registration = await visitor.request.post(origin + '/api/auth/register', {
      data: { email: 'visitor@example.test', password },
    });
    expect(registration.status()).toBe(201);
    const otherPage = await visitor.newPage();
    await otherPage.goto(origin);
    await otherPage.getByRole('button', { name: 'View', exact: true }).click();
    await expect(otherPage.getByRole('checkbox', { name: 'Mảng một chiều' })).toBeDisabled();
    await expect(otherPage.getByRole('button', { name: 'Edit', exact: true })).toHaveCount(0);
  } finally {
    await visitor.close();
  }

  const suggestedItem = page.getByRole('listitem').filter({ has: page.getByRole('checkbox', { name: 'Mảng hai chiều' }) });
  page.once('dialog', (dialog) => dialog.accept());
  await suggestedItem.getByRole('button', { name: 'Delete topic' }).click();
  await expect(page.getByText('1 of 1 topics complete')).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByText(email)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Rename topic' })).toBeVisible();
});
