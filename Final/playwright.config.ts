import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: {
    channel: process.env.STUDYMATCH_BROWSER || undefined,
    viewport: { width: 375, height: 812 },
  },
});
