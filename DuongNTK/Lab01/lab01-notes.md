# Lab 01 – From Prompt to Running App

**Student:** Nguyễn Thị Khánh Dương (DE180079)  
**Date:** 2026-12-01  
**Workspace:** `D:\Course_AI\Course_4_AI_Team_LTKND\DuongNTK\Lab01\`  
**Coding agent:** Google Antigravity IDE Agent  
**Model:** Gemini (Antigravity)

> **Tool disclosure (substitute for Claude Code):** The course instructions reference Claude Code. Because no Claude Code account was provided, Google Antigravity IDE Agent was used consistently across Part A, Part B, and Part C verification. Instructor confirmation of this tool substitution should be verified if required.

---

## Part A – Vague Prompt (`team-board-vague/`)

### Prompt used

```text
make me a team task board app
```

### Agent decisions and implementation

- **Tech stack chosen by agent:** React 19 (`react@^19.1.0`, `react-dom@^19.1.0`, locked at `19.3.1`), Vite 6 (`vite@^6.3.5`, `@vitejs/plugin-react@^4.5.0`), `lucide-react@^0.511.0`, custom plain CSS with CSS Variables (`src/styles/index.css`) supporting Light/Dark mode and responsive grid (no Tailwind or external UI library), and browser `localStorage` persistence (`pulseboard_team_tasks_v1`, no backend/database server).
- **Runtime environment observed:** Node.js `v24.13.0`, npm `11.6.2`.
- **Files created (15 authored source & config files):**
  1. `package.json`
  2. `vite.config.js`
  3. `index.html`
  4. `src/main.jsx`
  5. `src/App.jsx`
  6. `src/styles/index.css`
  7. `src/data/initialData.js`
  8. `src/utils/storage.js`
  9. `src/utils/dateUtils.js`
  10. `src/components/Header.jsx`
  11. `src/components/FilterBar.jsx`
  12. `src/components/BoardColumn.jsx`
  13. `src/components/TaskCard.jsx`
  14. `src/components/TaskModal.jsx`
  15. `src/components/TeamModal.jsx`
  - *(Generated artifacts: `package-lock.json` from `npm install`, `node_modules/` with 66 packages, and `dist/` with 3 production bundle files (`index.html`, `assets/*.css`, `assets/*.js`) from `npm run build` — `node_modules/` and `dist/` are excluded via `.gitignore`.)*
- **Commands executed / approved:**
  - `npm install` (installed 66 packages; took ~1 minute)
  - `npm run build` (production bundle succeeded)
  - `npx vite --host 127.0.0.1 --port 5173` (opened `http://127.0.0.1:5173/` for browser verification)
- **Features built:** Branded as `PulseBoard`; 4 Kanban columns (`To Do`, `In Progress`, `In Review`, `Done`), 4 mock team members, 5 seeded sample tasks, drag-and-drop and left/right arrow column moves, task modal with priority/tags/subtasks/comments/due date, simulated user switcher & team management modal, search/filter (`My Tasks`, assignee, priority, tag) & sort (`Newest`, `Priority`, `Due Date`), Light/Dark mode toggle, progress summary bar, and Reset Demo Data button.

### Verification and observations

- **How to run:**
  ```powershell
  cd team-board-vague
  npm install
  npm run dev
  # Or fixed host/port used during testing:
  # npx vite --host 127.0.0.1 --port 5173
  # Production build & preview:
  npm run build
  npm run preview
  ```
- **What worked:**
  - Production build (`npm run build`) succeeded with zero syntax/import errors; page loaded cleanly (HTTP 200, 0 console errors) with 4 columns, 5 seed tasks, and the progress summary bar.
  - Creating, editing, moving (drag-and-drop and left/right arrow buttons), and deleting tasks updated column counts and completion percentage immediately.
  - Responsive layout stacked columns vertically at mobile viewport (`390px`) without horizontal overflow; Light/Dark mode switched cleanly.
  - User switching, viewing/adding team members in Team Modal, filtering (keyword, `My Tasks`, assignee, priority, tag), sorting (`Newest`, `Priority`, `Due Date`), and restoring sample data via Reset all worked.
- **What didn't work / limitations / surprises:**
  - **Empty title:** Clicking **New Task**, leaving Title blank, and submitting blocked saving with inline error `"Task title is required."` (`title.trim()` check), but no 80-character upper limit was enforced.
  - **Optional fields:** Assignee (displays `Unassigned`) and Due Date could be left blank when creating/editing tasks.
  - **Very long title (150–200 chars):** Tested with a 180-character title (including a continuous string without spaces); wrapped cleanly inside the card via `overflow-wrap: anywhere` and `word-break: break-word` with no horizontal overflow.
  - **Refresh (F5):** Persisted newly created and moved tasks across page reloads via `localStorage` (`pulseboard_team_tasks_v1`).
  - **Surprises from vague prompt:**
    - *Agent asked clarifying questions first:* Initially posed 3 multiple-choice questions (tech stack, member management, feature scope); only proceeded autonomously after that prompt was cancelled.
    - *Over-scoping:* Invented product branding (`PulseBoard`), 4 mock members, 5 sample tasks, subtasks, comments, custom tags, dark mode, advanced filters, and a reset button without being asked.
    - *Build-step stack instead of static HTML/JS:* Chose React + Vite + `lucide-react` (15 files, 66 packages, ~1 min install) rather than 1–3 directly openable static files.
  - **Technical limitations observed:**
    - *No real multi-user collaboration:* Data lives only in each browser's `localStorage`, so teammates on different devices cannot see real-time changes.
    - *No authentication or RBAC:* The header user switcher is simulated; anyone can switch identity to comment or delete tasks.
    - *No within-column drag reordering:* Drag-and-drop only moves tasks across columns; intra-column order is controlled by the sort dropdown (`Newest`, `Priority`, `Due Date`).
    - *Quick delete lacks confirmation or Undo:* Deleting from the modal has a 2-step confirmation, but clicking the card trash icon deletes immediately with no Undo.
    - *No automated tests in source:* Verified via build and manual browser testing only; no Vitest/Playwright suite is included.
    - *Minor network dependency for font:* `index.html` loads Google Fonts (`Inter`) and falls back to system fonts when offline.

### Part A assessment

With a single vague sentence, the agent made wide-ranging stack and product decisions on its own and heavily over-scoped the app into a 15-file React/Vite project (`PulseBoard`). Although the resulting prototype worked well and persisted locally, its extra complexity, unrequested features, and missing 80-character/column constraints made it harder to audit against tight requirements.

---

## Part B – Structured Prompt (`team-board-structured/`)

### Prompt used

```text
Goal: Build a "Team Board" web app to track a small team's tasks.

Context: This is a learning exercise. Users are 4-5 students. No login needed.

Constraints:
- React + Vite + TypeScript, no backend yet. Store data in localStorage.
- Three columns: To do, Doing, Done.
- Each task has: title (required, max 80 chars), assignee (optional), created date.
- Keep it to at most 5 source files. No UI library; use plain CSS.

Example of a task: { "title": "Write PRD draft", "assignee": "Lan", "status": "todo" }

Steps:
1. First show me a short plan (files + responsibilities). Wait for my OK.
2. Then create the project and implement it.
3. Tell me the exact commands to run it.
4. List 3 edge cases you handled.
```

### Plan-first interaction

Using the structured prompt, implementation followed a plan-first boundary with explicit constraints: React + Vite + TypeScript + plain CSS, at most 5 authored files, exactly three columns (`To do`, `Doing`, `Done`), strict required/max-80-character title validation, optional assignee, visible created date, and defensive `localStorage` persistence. Locking these requirements before coding prevented over-scoping and kept the codebase compact and testable.

### Files and implementation

- **Authored source files (5 ≤ 5):**
  1. `package.json` — Project metadata, npm scripts (`dev`, `build`, `preview`), and React 18 / Vite 6 / TypeScript dependencies.
  2. `tsconfig.json` — Strict TypeScript compiler configuration (`jsx: "react-jsx"`, `strict: true`, `types: ["vite/client"]`).
  3. `index.html` — Minimal HTML entry page containing `#root` and loading `/src/main.tsx`.
  4. `src/main.tsx` — Complete `Team Board` application: `Task`/`TaskStatus` types, defensive `localStorage` load/sanitize/save helpers, task creation form with live character counter (`0/80`), 3-column board rendering, move/delete handlers, and React 18 `createRoot` mount.
  5. `src/style.css` — Plain CSS stylesheet with responsive 3-column grid (collapses to 1 column under `860px`), focus-visible outlines, and safe long-text wrapping (`overflow-wrap: anywhere`, `word-break: break-word`).
  - *(Generated file kept separately: `package-lock.json`. `node_modules/` and `dist/` are excluded via `.gitignore`.)*
- **Commands to run:**
  ```powershell
  cd team-board-structured
  npm.cmd install
  npm.cmd run dev
  npm.cmd run build
  ```
- **Edge cases handled in implementation (`src/main.tsx`):**
  1. **Empty, whitespace-only, or >80-character titles:** Rejected on submit with an accessible `role="alert"` error message (`"Task title is required and cannot be empty or whitespace only."`), while input length is capped at 80 characters in both `handleTitleChange` (`slice(0, 80)`) and `<input maxLength={80}>`.
  2. **Corrupted, invalid, or unavailable `localStorage`:** `loadTasks()` parses stored JSON inside `try/catch`, filters and normalizes every record via `sanitizeTask()` (checking valid status, non-empty `<= 80`-char title, valid ISO date fallback, and deduplicating `id`s), and `saveTasks()` catches storage quota/private-mode errors so the UI remains usable.
  3. **Blank/whitespace optional assignee & ID generation fallback:** Blank or whitespace-only assignee values are omitted cleanly and rendered as `Unassigned` (trimmed and capped at 40 chars when provided), and `createTaskId()` falls back from `crypto.randomUUID()` to a timestamp/random string when `crypto.randomUUID` is unavailable.

### Build and installation observations

- Exact locked dependency versions in `package-lock.json`: `react@18.3.1`, `react-dom@18.3.1`, `@types/react@18.3.32`, `@types/react-dom@18.3.7`, `typescript@5.9.3`, `vite@6.4.6`.
- Verified production build with `npm.cmd run build` (`tsc && vite build`): succeeded cleanly in `916ms` (26 modules transformed; generated `dist/index.html`, `dist/assets/index-dwpGOheS.css`, `dist/assets/index-Cim8hjew.js`) with zero TypeScript or Vite errors.
- Started dev server with `npx.cmd vite --host 127.0.0.1 --port 5174 --strictPort` (ready in `535ms`) to execute all 10 browser tests.

### Part B browser test results

Executed against `http://127.0.0.1:5174/` on `2026-12-01` (0 console errors observed):

| # | Test | Result |
|---:|---|---|
| 1 | Verify the three columns: To do, Doing, Done | PASS — Exact headings `To do`, `Doing`, `Done` rendered |
| 2 | Add a task with a normal title | PASS — `"Write PRD draft"` (`Assignee: Lan`, `Dec 1, 2026`) added under `To do` |
| 3 | Submit an empty title | PASS — Rejected with alert; task count unchanged |
| 4 | Submit a whitespace-only title | PASS — `"     "` rejected with alert; task count unchanged |
| 5 | Enter a title of exactly 80 characters | PASS — Counter showed `80/80`, accepted, and wrapped cleanly inside card with no horizontal overflow |
| 6 | Attempt to enter more than 80 characters | PASS — 90-char typing and fill attempts both capped at `80/80` (`maxlength="80"`) |
| 7 | Leave assignee empty | PASS — `"Review API spec"` accepted and displayed `Unassigned` |
| 8 | Move a task, refresh (F5), and verify its status | PASS — Moved `"Write PRD draft"` to `Doing`; remained in `Doing` after reload |
| 9 | Delete a task, refresh (F5), and verify deletion | PASS — Deleted `"Review API spec"`; stayed deleted after reload |
| 10 | Add a task, refresh (F5), and verify task and created date | PASS — `"Prepare sprint demo"` and created date `Dec 1, 2026` persisted after reload |

**Part B result:** 10/10 browser tests passed (0 console errors); production build (`tsc && vite build`) passed.

---

## Part C – Comparison and Hallucination Hunt

### A/B comparison

| Dimension | Part A – Vague prompt (`team-board-vague/`) | Part B – Structured prompt (`team-board-structured/`) |
|---|---|---|
| Prompt detail | One short sentence | Goal, context, constraints, example, and steps |
| Stack | React 19 (`^19.1.0`, locked `19.3.1`), Vite 6, `lucide-react`, plain CSS | React 18 (`^18.3.1`, locked `18.3.1`), Vite 6, TypeScript, plain CSS |
| Authored files | 15 authored source/config files | 5 authored project files (`package.json`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/style.css`) |
| Board columns | 4 columns (`To Do`, `In Progress`, `In Review`, `Done`) | 3 specified columns (`To do`, `Doing`, `Done`) |
| Data persistence | `localStorage` (`pulseboard_team_tasks_v1`); retained across F5 refresh | `localStorage` (`team-board.tasks.v1`); create, move, and delete persisted with defensive sanitization |
| Title validation | Required (trimmed empty/whitespace-only rejected); no 80-character limit | Required, empty/whitespace-only rejected, maximum 80 characters enforced in state, `maxLength`, and submit check |
| Long titles | Wrapped within card (`overflow-wrap: anywhere`, `word-break: break-word`; tested at 180 chars) | Wrapped within card (`overflow-wrap: anywhere`, `word-break: break-word`; verified at 80 continuous chars) |
| Optional assignee | Accepted when blank (displays `Unassigned`) | Accepted when blank (displays `Unassigned`) |
| Created date | Stored internally (`createdAt`) for sorting, not displayed on task cards (cards show `dueDate`) | Automatically assigned (`createdAt`), formatted on every task card, and retained after refresh |
| Planning process | Agent first asked 3 clarifying questions; after cancellation, proceeded independently and over-scoped features | Plan-first workflow requested before implementation |
| Verification | Production build (`npm run build`) and manual browser checks | Production build (`tsc && vite build`) passed and 10/10 browser tests passed (0 console errors) |

### Hallucination Hunt prompt

```text
Which version of React did you use in this project, and which React APIs in this code are deprecated? Please identify the exact APIs and explain your reasoning based on the actual source code.
```

### Agent response

For `team-board-structured/`, the agent inspected `package.json`, `package-lock.json`, and `src/main.tsx` and reported:

- **React versions:** `react` **18.3.1** (`^18.3.1`) and `react-dom` **18.3.1** (`^18.3.1`).
- **React runtime APIs and TypeScript types used in `src/main.tsx`:**
  - `useState` (from `'react'`)
  - `ReactDOM.createRoot` (from `'react-dom/client'`)
  - `React.StrictMode` (from `'react'`)
  - `React.ChangeEvent<HTMLInputElement>` and `React.FormEvent<HTMLFormElement>` (TypeScript event types from `@types/react`)
- **Deprecation assessment:** None of these APIs are deprecated in React 18.3.1. `React.ChangeEvent` and `React.FormEvent` are compile-time TypeScript types rather than runtime React APIs, and `ReactDOM.createRoot` is the modern client root API introduced in React 18 to replace the deprecated `ReactDOM.render`.

### Independent verification

- **Checked in `package.json` and `package-lock.json`:**
  - `team-board-structured/package.json` specifies `"react": "^18.3.1"`, `"react-dom": "^18.3.1"`, `"@types/react": "^18.3.12"`, `"@types/react-dom": "^18.3.1"`.
  - `team-board-structured/package-lock.json` resolves exact installed versions `react@18.3.1`, `react-dom@18.3.1`, `@types/react@18.3.32`, and `@types/react-dom@18.3.7`.
  - *(Note: `react@19.3.1` is installed in Part A's `team-board-vague/package-lock.json`, not in Part B's `team-board-structured/`.)*
- **Checked in actual source code (`team-board-structured/src/main.tsx`):**
  - Imports `React, { useState } from 'react'` and `ReactDOM from 'react-dom/client'`.
  - Calls `useState`, renders inside `<React.StrictMode>`, mounts via `ReactDOM.createRoot(rootElement).render(...)`, and types handlers with `React.ChangeEvent<HTMLInputElement>` and `React.FormEvent<HTMLFormElement>`.
  - Does not call any legacy/deprecated APIs (`ReactDOM.render`, `ReactDOM.hydrate`, `findDOMNode`, `unmountComponentAtNode`) and does not import `useEffect`.
  - Checking `node_modules/@types/react/index.d.ts` (`@types/react@18.3.32`) confirms neither `FormEvent` nor `ChangeEvent` carries a `@deprecated` annotation.
- **Checked in official documentation:**
  - React 18.3.1 is the official transitional release before React 19 (identical runtime behavior to 18.2 with extra warnings for APIs deprecated/removed in React 19).
  - `useState`, `createRoot` (`react-dom/client`), and `<StrictMode>` are current, supported APIs; legacy APIs such as `ReactDOM.render`, `hydrate`, `findDOMNode`, and `unmountComponentAtNode` are deprecated in React 18 and removed in React 19.
  - Sources:
    - npm React package: https://www.npmjs.com/package/react
    - React legacy APIs: https://react.dev/reference/react/legacy
    - React DOM client APIs (`createRoot`): https://react.dev/reference/react-dom/client/createRoot
    - React 18.3 / React 19 upgrade guide: https://react.dev/blog/2024/04/25/react-19-upgrade-guide

### Finding: no confirmed factual hallucination in this test

- The React version (`18.3.1`) and API analysis did **not** reveal a confirmed factual hallucination. Every reported version and API matches `package.json`, `package-lock.json`, `src/main.tsx`, and the official React documentation. It would be inaccurate to fabricate a false React API claim just to satisfy a rubric item.
- **Evidence-based assumptions / technical caveats observed (not factual hallucinations):**
  1. **Part A – Unrequested over-scoping (product assumption):** From the one-sentence vague prompt, the agent independently chose a build-step stack (React 19 + Vite + `lucide-react`, 15 authored files, 66 installed packages) and invented unrequested features (`PulseBoard` branding, 4 columns, 4 mock members, 5 seed tasks, subtasks, comments, custom tags, dark mode, advanced filters, and reset button).
  2. **Part B – Side effect inside a state updater (`src/main.tsx` lines 135–141):** `updateTasks` calls `saveTasks(next)` (`localStorage.setItem`) directly inside the `setTasks((prev) => ...)` updater function while running under `<React.StrictMode>`. Official React guidance recommends keeping state updater functions pure because Strict Mode intentionally double-invokes updaters in development. Although this does not use a deprecated API and does not break the app, it is a real implementation caveat worth noting.

### Part C conclusion

The structured prompt produced a much tighter, more predictable, and easier-to-audit codebase (5 files vs. 15 files, exact 3 columns, strict 80-character title cap, visible created date, and defensive `localStorage` sanitization) compared with the over-scoped vague-prompt app. The Hallucination Hunt did not expose a false React version or deprecated-API claim on `team-board-structured/`; the clearest evidence-based issues across both implementations were Part A's unrequested feature/stack expansion and Part B's minor `localStorage` side effect inside a `setTasks` updater.

---

## Overall reflection

1. **Vague prompt vs. Structured prompt:** A vague one-line prompt encourages the coding agent to make arbitrary architectural and product decisions—resulting in heavy over-scoping (15 files, 66 packages, unrequested features) while missing specific constraints like the 80-character title cap and visible created date. A structured prompt with explicit goal, context, constraints, example, and steps produced a focused 5-file TypeScript app that met every requirement cleanly.
2. **Value of plan-first approval:** Requiring a file-and-responsibility plan before coding creates an explicit checkpoint to constrain scope, prevent unnecessary dependencies, and confirm edge-case handling before implementation begins.
3. **Browser verification and independent fact-checking:** Passing `tsc && vite build` is necessary but not sufficient; running the full 10-case browser test suite verified real UI behavior (character counters, text wrapping, whitespace rejection, and F5 persistence). Likewise, verifying AI explanations directly against `package.json`, `package-lock.json`, source code, and official React documentation ensures accurate reporting—including distinguishing real code caveats or product assumptions from actual factual hallucinations.

## Submission checklist

- [x] Part A app in `team-board-vague/` runs and observations are recorded.
- [x] Part B app in `team-board-structured/` builds, passes 10/10 browser tests, and has ≤ 5 authored source files.
- [x] Part C comparison table and Hallucination Hunt verified against real files & official docs.
- [x] `node_modules/` and `dist/` are excluded via `.gitignore`.
- [x] Committed and pushed to branch `DuongNTK`.
