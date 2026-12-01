# Lab 01 Execution Plan – From Prompt to Running App

Workspace: `D:\cousera 4-AI\lab01_work`
Tool required by lab: **Claude Code** (v2.1.332 installed). Devin only coordinates/verifies — it does NOT write the app code.

## Pre-flight (done)
- [x] Read all course materials → `COURSE_MATERIALS_AUDIT.md`
- [x] `git --version` → 2.49.0.windows.1
- [x] Node.js LTS → v26.13.1 (installed at `D:\EXE101`, added to user PATH)
- [x] npm → 11.20.0
- [x] Claude Code → 2.1.332 (`claude --version` OK)
- [ ] `claude` → `/login` → `/status` — **user must do this**

## Part A – Vague prompt (`team-board-vague/`)
| Step | Action | Evidence to record |
|------|--------|--------------------|
| A1 | `git init` (done) + `claude` in folder | — |
| A2 | Send exact prompt `make me a team task board app` | prompt text |
| A3 | Approve actions; read every command before approving | list of commands run, unexpected ones |
| A4 | Run app as agent suggests; open in browser | how it runs, port |
| A5 | Record in lab01-notes.md: stack chosen, # files, works/doesn't, surprises | notes |

## Part B – Structured prompt (`team-board-structured/`)
| Step | Action | Evidence |
|------|--------|----------|
| B1 | `git init` (done) + `claude` | — |
| B2 | Send 5-rule prompt from lab (Goal/Context/Constraints/Examples/Steps), improved if needed | prompt used |
| B3 | Agent shows plan → **wait for my approval** → then build | plan text, approval |
| B4 | Verify stack: React+Vite+TS, localStorage, plain CSS, no backend, ≤5 source files | file list, package.json |
| B5 | Run app; test edge cases: empty title, 81-char title, reload persistence | results |
| B6 | `git add -A && git commit -m "Team board – structured prompt version"` | commit hash |

## Part C – Compare & hallucination
| Step | Action | Evidence |
|------|--------|----------|
| C1 | Fill comparison table (stack, files, reqs met /5, bugs, fixes) | table in notes |
| C2 | Ask agent: React version + deprecated APIs | agent answer |
| C3 | Verify vs package.json + official React docs | verdict |
| C4 | Document ≥1 hallucination/wrong assumption with evidence | notes |

## Part D – M0 (team, after class)
- [ ] Deferred per user: draft only, not now.

## Deliverables
- [ ] `lab01-notes.md` (Parts A–C) — real results only
- [ ] `COURSE_MATERIALS_AUDIT.md` — done
- [ ] `team-board-vague/`, `team-board-structured/` — via Claude Code only
