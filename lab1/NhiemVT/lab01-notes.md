# Lab 01 Notes – From Prompt to Running App

## Part A – Vague Prompt (`team-board-vague/`)
- **Prompt used:** `make me a team task board app`
- **Stack chosen by agent:** HTML + CSS + Vanilla JavaScript + `localStorage` (no React/TypeScript).
- **Files created (3):** `index.html`, `style.css`, `app.js`
- **What works:** Add task, move between columns, delete task, persists in `localStorage`.
- **What doesn't / unexpected:**
  - Used "In Progress" instead of "Doing".
  - Added unrequested `priority` field and 3 sample tasks.
  - Missing `createdAt` date and 80-character limit on `title`.

---

## Part B – Structured Prompt (`team-board-structured/`)
- **Stack specified:** React + Vite + TypeScript + plain CSS + `localStorage`.
- **Source files in `src/` (5):** `types.ts`, `storage.ts`, `App.tsx`, `App.css`, `main.tsx`.
- **Edge cases handled:**
  1. Empty/whitespace-only title rejected with `"Title is required."`.
  2. Title > 80 characters rejected with `"Title must be at most 80 characters."`.
  3. Data persists across page reloads via `localStorage` with safe JSON parsing fallback.

---

## Part C – Comparison & Hallucination Hunt

| Question | Vague prompt | Structured prompt |
|----------|--------------|-------------------|
| Stack chosen | HTML + CSS + Vanilla JS (agent guessed) | React + Vite + TypeScript + plain CSS (as specified) |
| Files created | 3 files | 5 source files in `src/` (+ config files) |
| Requirements met (out of 5) | 2 / 5 (columns & persistence partially met; wrong stack, wrong column name, missing length limit & created date) | 5 / 5 |
| Bugs / gaps found | No 80-char limit, missing `createdAt`, wrong column name | None in build/validation |
| Fixes you had to ask for | Would require full rewrite to React + TS | 0 |

### Hallucination / Wrong assumption check
- **Question asked:** *"Which version of React did you use, and which React APIs in this code are deprecated?"*
- **Verified against `package.json` & `npm list react`:**
  - `package.json` specifies `"react": "^19.0.0"`, while the actual installed version is `react@19.3.1`.
  - **Code check:** `src/main.tsx` uses `createRoot` from `react-dom/client` and `src/App.tsx` uses standard hooks (`useState`, `useEffect`) and `FormEvent` — no deprecated APIs (such as `ReactDOM.render`, `findDOMNode`, or `propTypes`) are used.
  - **Typical agent trap / assumption to watch for:** When asked about versions without reading `node_modules` / lockfile, an agent often guesses `18.x` or quotes only `^19.0.0` from `package.json` instead of the resolved `19.3.1`, or flags `FormEvent` / `React.FC` inaccurately without checking the installed `@types/react` version.
