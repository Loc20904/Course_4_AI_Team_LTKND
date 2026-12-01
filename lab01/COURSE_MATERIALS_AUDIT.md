# Course Materials Audit – Course 4: The Modern AI Software Developer (v2)

Date: 2026-11-30 · Auditor: Devin (AI coding agent) · Scope: full read of all course materials before Lab 01

Source root: `D:\cousera 4-AI\Course4_ModernAISoftwareDeveloper_Materials\Course4_ModernAISoftwareDeveloper_Materials`

---

## 1. Directory structure

```
Course4_ModernAISoftwareDeveloper_Materials/   (nested once inside an outer folder of the same name)
├── README.md
├── Setup_Guide.md
├── Syllabus/
│   └── Course4_Syllabus_v2.xlsx                (7 sheets)
├── Session01 … Session10/                      (each: 1 .pptx slides + 1 LabXX_*.md)
├── Templates/                                  (10 .md templates)
└── Instructor/
    ├── Instructor_Guide.md                     (instructor-only; kept in this copy)
    └── demos/
        ├── bug-hunt/      (Express app + 5 seeded bugs + vitest)
        ├── mini-agent/    (mini-agent.mjs, ~60-line agent loop demo)
        ├── prompt-injection-demo/ (README with hidden payload + utils.js + notes)
        └── weather-mcp/   (weather-mcp-server.mjs, MCP server example)
```

## 2. Documents reviewed

| # | Document | Format | Status |
|---|----------|--------|--------|
| 1 | README.md | md | Read fully |
| 2 | Setup_Guide.md | md | Read fully |
| 3 | Syllabus/Course4_Syllabus_v2.xlsx | xlsx | All 7 sheets extracted & read (Learning Outcomes, Syllabus, Schedule, Session Plan, LO Matrix, Assessment, Project Brief, Final Rubric, Glossary, Tools & Setup) |
| 4 | Session01/Lab01_From_Prompt_to_Running_App.md | md | Read fully |
| 5 | Session01/Session01_….pptx | pptx | Slide text extracted & read (14 slides). Speaker notes not extracted. |
| 6 | Session02…Session10 LabXX_*.md (9 files) | md | Read fully |
| 7 | Session02…Session10 SessionXX_*.pptx (9 files) | pptx | Slide text extracted & read. Speaker notes not extracted. |
| 8 | Templates/*.md (10 files) | md | Read fully: Problem_Statement, PRD, CLAUDE, PR, AI_Engineering_Log, Security_Report, Review_Comparison, Runbook, Postmortem, Final_Report |
| 9 | Instructor/Instructor_Guide.md | md | Read fully (instructor-only material; README says it should be removed before sharing with students) |
| 10 | Instructor/demos/bug-hunt/* | js/json/md | Read fully (app.js, server.js, store.js, tests, README, package.json) |
| 11 | Instructor/demos/mini-agent/mini-agent.mjs | mjs | Read fully |
| 12 | Instructor/demos/prompt-injection-demo/* | md/js | Read fully (README, INSTRUCTOR_NOTES, utils.js) |
| 13 | Instructor/demos/weather-mcp/weather-mcp-server.mjs | mjs | Read fully |

**Total files in the folder: ~70.** Every file was opened; pptx/xlsx were parsed via their XML contents (no third-party libs installed). Only speaker notes inside .pptx files were not extracted.

## 3. What the course is

- **ADLC01 – The Modern AI Software Developer (v2.0)**, Undergraduate IT, Semester 5. 20 contact hours = 10 sessions × 120 min (20' concept / 70' lab / 20' demo & review / 10' exit ticket) + ~30h self-study.
- **Format:** build-first. Teams of **4–5** build **one web app** from Session 1 to Demo Day. **Claude Code is the required main tool** with a course account.
- **Pre-reqs:** OOP, basic JS/TS + React, basic Git. Recommended: Course 3.
- **Grading:** in-class labs+exit tickets 10% · weekly increments 25% · MVP checkpoint 10% · AI Engineering Log 15% (individual) · final product+Demo Day 25% (team) · individual Q&A+contribution 15%. Pass needs GPA ≥ 7 + Demo Day attendance + submitted log.
- **Academic integrity:** AI use is expected, but students must review/understand merged code, keep an AI Engineering Log (`logs/<name>.md`), and explain code at Demo Day.

## 4. Required tech & tools (from Setup Guide + syllabus "Tools & Setup")

| Tool | Needed for | Notes |
|------|-----------|-------|
| Git 2.x | all | Git Bash recommended for lab commands |
| Node.js LTS (v22+) + npm | S2+ | same major version across class |
| VS Code | all | optional Claude Code extension |
| GitHub account (+2FA, `gh auth`) | all | instructor gets read access to team repos |
| **Claude Code** (course account) | **all labs** | `claude` → `/login` → `/status` |
| Vitest, Supertest, Playwright | S4+ | per-project via npm |
| GitHub Actions | S4+ | CI on every PR |
| Semgrep CLI | S7 | pip/brew/Docker |
| v0/Bolt/Lovable free tier | S6 | one generator per team |
| Vercel or Render + Neon/Supabase | S9 | free tier, no credit card |

**Course product baseline (deviations need instructor approval in S2):** React (Vite/Next.js) + TypeScript frontend; Node.js (Express/Next API) backend; SQLite→PostgreSQL via Prisma; Vitest+Supertest+Playwright; GitHub Actions; Vercel/Render deploy. Min scope: ≥2 entities CRUD, auth + permission rule, 1 LLM/external integration, validation, responsive UI.

## 5. Git / PR / testing rules

- One GitHub repo per team; `main` protected; **all changes via PR with ≥1 reviewer**; no direct pushes to main; squash merge recommended.
- `.env` never committed (`.env.example` required); CLAUDE.md kept current.
- PR template at `.github/pull_request_template.md`; test-first workflow from S4; CI required check on main.
- Team grades multiplied by peer-evaluation factor 0.8–1.1 (Git evidence used).

## 6. Documents most relevant to Lab 01

1. `Session01/Lab01_From_Prompt_to_Running_App.md` — the lab spec itself.
2. `Session01/Session01_From_Prompt_to_Running_App.pptx` — concept slides (LLM, agent loop, 5 prompt rules, key terms).
3. `Setup_Guide.md` — pre-flight checklist & install steps.
4. `Templates/Problem_Statement_template.md` — for M0 deliverable.
5. `Syllabus` sheets *Schedule* (S1 row), *Project Brief* (M0), *Glossary* (S1 terms), *Tools & Setup*.
6. `Instructor/Instructor_Guide.md` §Session 1 — grading hints (instructor-only).

## 7. What Lab 01 requires (from the lab file)

- **Part A (vague prompt):** `mkdir team-board-vague`, `git init`, `claude`, prompt exactly `make me a team task board app`. Record chosen stack, file count, what works/doesn't, unexpected commands.
- **Part B (structured prompt):** `team-board-structured`, use the given 5-rule prompt (Goal/Context/Constraints/Examples/Steps). Stack: **React + Vite + TypeScript, localStorage, plain CSS, no backend, no UI library, ≤5 source files**. Columns To do/Doing/Done; title required ≤80 chars; optional assignee; created date. Agent must plan first and wait for approval. Test edge cases (empty title, 81-char title, reload persistence). Then `git add -A && git commit -m "Team board – structured prompt version"`.
- **Part C:** comparison table (stack, files, requirements met /5, bugs, fixes) + ask agent "Which version of React… which APIs are deprecated?" and verify against `package.json` + official React docs; document ≥1 hallucination/wrong assumption **with evidence**.
- **Part D (M0, team, after class):** team of 4–5, roles, GitHub repo with protected `main`, `docs/problem-statement.md` from template, submit repo link before Session 2.
- **Deliverables:** `lab01-notes.md` (in class) + team repo link (before S2). Work mode: pairs in class.

## 8. Missing / caveats

- `.pptx` speaker notes were not extracted (slide body text was). If the instructor added notes, they are unread.
- No `Glossary.md` file exists separately — the Glossary is a sheet inside the xlsx (read).
- No separate "Project Brief" file — it is a sheet in the xlsx (read).
- `Instructor_Guide.md` and the bug-hunt answer key are marked instructor-only; present in this copy.
- Lab 01 explicitly requires **Claude Code**; substituting another agent would not satisfy the lab.

## 9. Environment check result (see Phase 3 detail in session notes)

| Tool | Result |
|------|--------|
| Git | ✅ 2.49.0.windows.1 |
| Node.js | ❌ not installed / not on PATH |
| npm | ❌ not installed |
| Claude Code | ❌ not installed |
| VS Code | ✅ 1.147.0 (`code` on PATH) |
| winget | ✅ v1.29.380 (can install Node/Claude Code) |
| nvm/fnm | ❌ not installed |
