# StudyMatch · Lab 04

This test-first snapshot includes Vitest, Supertest and Playwright tests. See the [lab notes](docs/lab04-notes.md) and the [GitHub Actions workflow](../.github/workflows/lab4.yml).

From lab4/, run npm ci, then npx prisma generate --schema=server/prisma/schema.prisma and npm test. The workflow documents the separate SQLite setup for the browser tests.
