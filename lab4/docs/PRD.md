# PRD – StudyMatch (Team LTKND)

## Overview
StudyMatch helps FPT University students find course-specific study sessions and track shared review checklists instead of getting lost in noisy Facebook/Zalo groups.

## Must-Have User Stories

### US-01: Manage Study Sessions (CRUD)
As a student, I can create, view, edit, and delete study sessions with course code, title, schedule, and mode (`online` / `on-campus`).
- **AC1:** Given valid `courseCode`, `title`, and `schedule`, when I submit `POST /api/sessions`, then the session is saved and returned with HTTP `201`.
- **AC2:** Given an empty `title` or invalid `courseCode`, when I submit `POST /api/sessions`, then the API returns HTTP `400` with `{ "error": "..." }` and nothing is saved.

### US-02: Filter Sessions by Course
As a student, I can filter open study sessions by course code (`PRO192`, `CSD201`, etc.) so I only see sessions for my exam.
- **AC1:** Given sessions for `PRO192` and `CSD201`, when I request `GET /api/sessions?course=PRO192`, then only `PRO192` sessions are returned.
- **AC2:** Given a non-existent session ID, when I request `GET /api/sessions/:id`, then HTTP `404` is returned.

### US-03: Session Topic Checklist (Lab 04 Test-First Feature)
As a session participant, I can add, toggle, and remove topic checklist items inside a study session so our group tracks what we have reviewed.
- **AC1:** Given an existing session, when I `POST /api/sessions/:id/checklist` with a valid `topic`, then the checklist item is created with `completed: false` and HTTP `201`.
- **AC2:** Given an empty `topic`, when I `POST /api/sessions/:id/checklist`, then HTTP `400` with `{ "error": "..." }` is returned.
- **AC3:** Given a checklist item, when I `PATCH /api/checklist/:itemId` with `{ "completed": true }`, then its `completed` state updates and returns HTTP `200`.
- **AC4:** Given a non-existent session ID, when I `POST /api/sessions/999999/checklist`, then HTTP `404` is returned.

## Out of Scope (v1)
- Paid tutoring / payment gateway (deferred to EXE101).
- Real-time video/voice chat inside the app.
