import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { createApp } from './app.js';

const db = new PrismaClient();
const port = Number(process.env.PORT ?? 3000);
const server = createApp(db).listen(port, '127.0.0.1', () => {
  console.log('StudyMatch API listening at http://127.0.0.1:' + port);
});

function shutdown() {
  server.close(() => {
    void db.$disconnect();
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
