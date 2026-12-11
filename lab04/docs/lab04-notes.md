# Lab 04 – Testing with AI Notes

## Test Suite Summary
- **Server (Vitest + Supertest):** 13 tests across `sessions.test.ts` (6), `checklist.test.ts` (4), `validation.test.ts` (3).
- **Client (Vitest + Testing Library):** 2 tests in `client/tests/App.test.tsx`.
- **E2E (Playwright):** 1 full-stack user flow in `e2e/study-match.spec.ts`.
- **Total:** 15 unit/API tests + 1 E2E test.

## Test-First Evidence (US-03)
- `server/tests/checklist.test.ts` was committed first while failing (4 red tests) before implementing `POST /api/sessions/:id/checklist` and `PATCH /api/checklist/:itemId`.

## Weak-Test Hunt
- **File:** `server/tests/sessions.test.ts` (`rejects empty title on creation`)
- **Before (weak):** `expect(res.status).toBeDefined()` — would pass even if the server returned `500` or `201`.
- **After (fixed):** `expect(res.status).toBe(400); expect(res.body.error).toMatch(/title/i);` — verifies exact validation status and error message.
