# Lab 05 · Agent automations

| Command | Use | Evidence from this lab |
|---|---|---|
| /plan-feature | Identify the story, files and acceptance checks before editing | Course lookup uses the existing list route and Prisma model |
| /verify-feature | Inspect changes and run checks from Final/ | API asserts normalized matching and rejects an incomplete code |

Feature 4 is an optional course query on the existing schedule endpoint. For example, GET /api/study-sessions?courseCode=pro192 returns the matching PRO192 sessions in time order. Omitting the query returns the full schedule. The command files capture the prompts used as planning and verification checklists. An interactive Claude Code run remains a team exercise.
