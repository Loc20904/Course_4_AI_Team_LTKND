import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { createApp } from './app.js';

const db = new PrismaClient();
const port = Number(process.env.PORT ?? 3000);
const server = createApp(db).listen(port, '127.0.0.1', () => {
  console.log(JSON.stringify({ event: 'server_started', port }));
});

function shutdown() {
  server.close(() => {
    void db.$disconnect();
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
