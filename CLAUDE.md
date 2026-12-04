# StudyMatch – Agent Context (`CLAUDE.md`)

## Project Summary
StudyMatch is a web app for FPT University students to create and join course-specific study sessions (`PRO192`, `CSD201`, `OSG202`, etc.) with shared topic checklists.

## Tech Stack
- **Monorepo:** npm workspaces (`client/`, `server/`)
- **Frontend:** React + Vite + TypeScript (`client/`)
- **Backend:** Node.js + Express + TypeScript (`server/`), `zod` for validation
- **Database:** Prisma ORM + SQLite (`server/prisma/schema.prisma`)
- **Testing:** Vitest + Supertest (`server/tests/`), Vitest + Testing Library (`client/tests/`), Playwright (`e2e/`)

## Exact Commands
- Install: `npm install`
- Dev (both): `npm run dev`
- Typecheck / lint: `npm run lint`
- Unit & API tests: `npm test`
- E2E tests: `npm run test:e2e`
- Prisma migrate/push (inside `server/`): `npx prisma db push`

## Folder Structure
- `server/src/app.ts` – Express app export (never call `app.listen` here)
- `server/src/index.ts` – Server entrypoint calling `app.listen`
- `server/src/routes/` – REST endpoints returning `{ error: "..." }` on 4xx/5xx
- `client/src/` – React UI components and API client
- `e2e/` – Playwright end-to-end tests

## Workflow & Testing Rules
- Always plan before editing multiple files; never commit directly to `main`.
- Never commit `.env` or real secrets; keep `.env.example` updated.
- Never change test files to make failing implementation pass without asking.
- Keep changes minimal and scoped to the current user story.
