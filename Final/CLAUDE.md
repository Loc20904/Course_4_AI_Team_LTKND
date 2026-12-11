# CLAUDE.md

## Project

StudyMatch helps FPT students discover course-specific review sessions and track review topics. Read `docs/PRD.md` for scope and acceptance criteria.

## Stack

React, Vite and TypeScript in `client/`. Express 5, TypeScript, Zod and Prisma with SQLite in `server/`. Both are npm workspaces.

## Commands

Run from `Final/` with Node.js 22.12+ and npm. Follow `README.md` for initial environment setup.

```bash
npm ci
npm run db:setup
npm run dev
npm test
npm run lint
npm run build
npm run test:e2e
```

Vite serves the web app on port 5173 and proxies the API to port 3000 by default. For schema changes, run `npx prisma migrate dev --name <change>` from `server/`.

## Structure

- `docs/PRD.md` contains scope and acceptance criteria.
- `client/src/` contains the schedule, form, API calls and styles.
- `server/src/routes/` contains API validation and resource handlers.
- `server/prisma/` contains the schema and migrations.
- `server/test/` contains HTTP integration tests backed by an isolated SQLite database.
- `e2e/` exercises the browser flow with a simulated LLM response and an isolated SQLite database.
- `.claude/commands/` contains the `/verify-final` and `/review-access` workflows.

## Conventions

- Use strict TypeScript. Name files in kebab-case and React components in PascalCase.
- Validate request input with Zod at the route boundary. Return `{ "error": "…" }` with the appropriate HTTP status.
- Store times as UTC instants and convert at the UI boundary.
- Enforce ownership in the API and keep OpenAI calls and credentials on the server.

## Workflow

- Plan multi-file changes first and get team approval before implementation.
- Verify against the PRD and run tests and lint before review.
- Never commit directly to main or force-push.
- Never read, edit, print or commit real `.env` files. Document example values in `.env.example`.
- Raise scope decisions with the product owner.
