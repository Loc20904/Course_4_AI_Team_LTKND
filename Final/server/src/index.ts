import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { openAiSuggestions } from './suggestions.js';

const db = new PrismaClient();
const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';
const production = process.env.NODE_ENV === 'production';
const apiKey = process.env.OPENAI_API_KEY?.trim();
const server = createApp(db, {
  secureCookies: production,
  trustProxy: process.env.TRUST_PROXY === '1',
  logRequests: production,
  staticDir: production ? fileURLToPath(new URL('../../client/dist/', import.meta.url)) : undefined,
  suggestTopics: apiKey ? openAiSuggestions(apiKey, process.env.OPENAI_MODEL?.trim() || undefined) : undefined,
}).listen(port, host, () => {
  console.log('StudyMatch listening at http://' + host + ':' + port);
});

function shutdown() {
  server.close(() => {
    void db.$disconnect();
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
