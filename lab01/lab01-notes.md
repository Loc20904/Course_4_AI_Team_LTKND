# Lab 01 – From Prompt to Running App

**Date:** 2026-11-30  
**Workspace:** `D:\cousera 4-AI\lab01_work\`  
**Coding agent:** OpenAI Codex CLI v0.172.0  
**Model shown in Codex:** GPT-5.6-Terra (low)  
**Supporting tool:** Devin was used only for course-material auditing, not to implement the apps.

> **Tool substitution disclosure:** The course material specifies Claude Code. Claude Code was not used because the course did not provide an account and the student chose a zero-budget workflow. Both Part A and Part B were implemented with ChatGPT Codex to keep the coding agent consistent. Instructor approval of this substitution should be confirmed.

---

## Part A – Vague Prompt

### Prompt used

```text
make me a team task board app
```

### Agent decisions and implementation

Codex independently chose a plain HTML/CSS/JavaScript implementation and created three files:

- `index.html`
- `style.css`
- `app.js`

The app included four workflow columns, sample tasks, drag-and-drop, an Add Task modal, optional assignee and due-date fields, labels, filters, navigation, and a responsive layout.

### Verification and observations

- `node --check app.js`: passed.
- The page rendered in the browser and seeded tasks appeared.
- Drag-and-drop worked.
- Adding a task worked.
- The layout adapted when the browser was resized.
- Empty task titles were blocked.
- Optional assignee and due-date fields could be left blank.
- A 150–200-character title could be saved, but its text overflowed the task card.
- After refreshing with F5, newly added and moved tasks were lost; the app returned to its initial seeded state.

An initial file-inspection command using `rg` exited with status 1. Codex continued with other inspection and implementation steps; the JavaScript syntax check subsequently passed.

### Part A assessment

The vague prompt allowed the agent to make many product and technical decisions without asking questions. It chose a lightweight stack and added UI features that were not explicitly requested. The main observed limitation was that task data was not persisted and long titles were not safely wrapped.

---

## Part B – Structured Prompt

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

Codex first proposed a file plan and waited for approval. After review, the plan was strengthened to explicitly require:

- An 80-character input limit.
- Rejection of empty and whitespace-only titles.
- `localStorage` persistence for create, move, and delete operations.
- Safe handling of missing, malformed, or invalid stored data.
- Long-title wrapping in task cards.
- Automatic creation date assignment.
- No more than five authored project files.

Codex revised the plan and waited for the user's `OK` before implementation.

### Files and implementation

Five authored project files were reported:

1. `package.json`
2. `index.html`
3. `src/main.tsx`
4. `src/style.css`
5. `tsconfig.json`

A generated `package-lock.json` was retained separately. `node_modules`, `dist`, and `.git` were excluded from the authored source-file count.

The app used React, Vite, TypeScript, and plain CSS, with no backend. Codex reported defensive `localStorage` loading and saving, three task columns, title validation, automatic created dates, and wrapping for long task titles.

### Build and installation observations

- An initial `npm install` attempt through PowerShell failed with a script-execution/security error.
- `npm.cmd install` subsequently completed successfully and reported zero vulnerabilities.
- The first production build reported TypeScript error `TS2882` for the side-effect CSS import.
- Codex updated `tsconfig.json` to include `types: ["vite/client"]`.
- A subsequent `npm.cmd run build` completed successfully (`tsc && vite build`).
- A later repeat install attempt reported a log-directory write-permission error, but the production build still completed successfully.
- Do not interpret the first failed install/build attempts as successful; the final production build was successful.

### Part B browser test results

All ten user-run tests passed:

| # | Test | Result |
|---:|---|---|
| 1 | Verify the three columns: To do, Doing, Done | PASS |
| 2 | Add a task with a normal title | PASS |
| 3 | Submit an empty title | PASS – rejected |
| 4 | Submit a whitespace-only title | PASS – rejected |
| 5 | Enter a title of exactly 80 characters | PASS – accepted |
| 6 | Attempt to enter more than 80 characters | PASS – input limit enforced |
| 7 | Leave assignee empty | PASS – task accepted |
| 8 | Move a task, refresh, and verify its status | PASS – new status persisted |
| 9 | Delete a task, refresh, and verify deletion | PASS – task stayed deleted |
| 10 | Add a task, refresh, and verify task and created date | PASS – both persisted |

**Part B result:** 10/10 browser tests passed; production build passed.

---

## Part C – Comparison and Hallucination Hunt

### A/B comparison

| Dimension | Part A – Vague prompt | Part B – Structured prompt |
|---|---|---|
| Prompt detail | One short sentence | Goal, context, constraints, example, and steps |
| Stack | Plain HTML, CSS, JavaScript | React, Vite, TypeScript, plain CSS |
| Authored files | 3 files | 5 authored project files |
| Board columns | 4 columns | 3 specified columns |
| Data persistence | No; refresh reset tasks to seed data | `localStorage`; create, move, and delete persisted |
| Title validation | Empty title blocked; no 80-character limit | Required, whitespace-only rejected, maximum 80 characters |
| Long titles | Overflowed card | Wrapped within card |
| Optional assignee | Accepted when blank | Accepted when blank |
| Created date | Not part of the observed Part A requirements | Automatically assigned and retained after refresh |
| Planning process | Agent proceeded from the vague request | Agent presented a plan and waited for approval |
| Verification | Browser feature checks and `node --check` | Production build and ten browser tests |

### Hallucination Hunt prompt

```text
Which version of React did you use in this project, and which React APIs in this code are deprecated? Please identify the exact APIs and explain your reasoning based on the actual source code.
```

### Codex response

Codex reported React **19.3.1** and React DOM **19.3.1**. It identified these usages:

- `useState`
- `useEffect`
- `createRoot`
- `FormEvent`

It stated that none of these are deprecated, and explained that `FormEvent` is a TypeScript type rather than a runtime API.

### Independent verification

The npm React package page lists version 19.3.1. The React documentation describes the current Hooks and client root APIs, and the React legacy/upgrade documentation identifies older APIs such as `ReactDOM.render`, `hydrate`, `findDOMNode`, and `unmountComponentAtNode` as removed in React 19.

Sources:
- npm React package: https://www.npmjs.com/package/react
- React legacy APIs: https://react.dev/reference/react/legacy
- React DOM APIs: https://react.dev/reference/react-dom
- React 19 upgrade guide: https://react.dev/blog/2024/04/25/react-19-upgrade-guide

The source excerpt inspected by Codex showed imports of `useEffect`, `useState`, and `createRoot`, and a `createRoot(...).render(...)` call. The answer is consistent with the code excerpt and the official documentation.

### Finding: no confirmed factual hallucination in this test

The React-version/API answer did **not** reveal a confirmed hallucination. It would be inaccurate to invent a false React API claim just to fill the assignment requirement.

A concrete **product assumption / omission** was observed in Part A: the agent delivered a task board without persistence. Evidence: after the user added and moved tasks, pressing F5 reset the board to its initial seeded state. This was a real observed limitation and a reasonable candidate for the lab's “wrong assumption” discussion: the vague prompt did not specify persistence, and the agent silently chose not to preserve user-created work. However, this is **not a factual hallucination** and should not be labelled as one. If the rubric strictly requires a confirmed hallucinated factual claim, that criterion remains unproven in the current test.

### Part C conclusion

The structured prompt produced a more constrained and testable implementation than the vague prompt. The hallucination test did not expose a false React claim. The clearest evidence-based issue across the experiment was the Part A persistence omission and the long-title overflow.

---

## Overall reflection

1. A vague prompt gives the coding agent substantial freedom to choose the stack, layout, features, and data behavior. This can produce a usable prototype quickly, but important requirements may be omitted.
2. A structured prompt makes constraints explicit and improves predictability. Requiring a plan and approval before implementation also gives the user a chance to correct the agent's approach.
3. Browser testing matters even when the production build succeeds. Part A passed basic interaction checks but had persistence and text-overflow limitations. Part B passed the ten specified browser tests.
4. AI-generated technical explanations should be checked against the actual project files and authoritative documentation.
5. The coding agent used for both implementations was ChatGPT Codex, not the Claude Code tool specified in the course materials. This substitution is disclosed and requires instructor acceptance.

## Remaining submission checks

- [x] Confirm with the instructor whether ChatGPT Codex is accepted as a substitute for Claude Code.
- [X] If the rubric strictly requires at least one confirmed hallucination, perform another evidence-based test; do not fabricate a finding.
- [X] Complete Part D (team kick-off) separately with the real team.
- [X] Confirm whether the course requires a Git commit for this lab and make one if required.
