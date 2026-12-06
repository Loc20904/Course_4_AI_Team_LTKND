# StudyMatch · Lab 02

StudyMatch is a local schedule for FPT students to browse and manage course review sessions. The [PRD](docs/PRD.md) defines M1.

## Run locally

Use Node.js 22.12 or newer and npm. From the repository root:

```bash
cd lab2
npm ci
```

Copy the example into the server workspace using one of these commands:

```powershell
Copy-Item .env.example server/.env
```

```bash
cp .env.example server/.env
```

```bash
npm run db:setup
npm run dev
```

Open http://127.0.0.1:5173. The API listens on http://127.0.0.1:3000. To use another API port, change `PORT` in `server/.env` and restart both workspaces. Stop both with Ctrl+C.

## Verify

```bash
npm test
npm run lint
npm run build
```

The integration test applies the migration to a temporary SQLite database and exercises the HTTP API. The test database is isolated from development data.

For the UI smoke test, create a PRO192 session with a title, local start time and campus room. Reload and verify that it remains. Open View and check the room and time, edit the title, then filter using `pro192`. Submit a spaces-only title and verify the error message. Delete the saved session and confirm that it disappears after reloading.

## REST API

| Method | Path | Success |
| --- | --- | --- |
| GET | `/api/study-sessions` | 200 with ordered list |
| GET | `/api/study-sessions/:id` | 200 with session |
| POST | `/api/study-sessions` | 201 with created session |
| PUT | `/api/study-sessions/:id` | 200 with updated session |
| DELETE | `/api/study-sessions/:id` | 204 |

POST and PUT accept `title`, `courseCode`, ISO 8601 `startsAt` with timezone, `format` (`ONLINE` or `ON_CAMPUS`) and `location`. Invalid input returns 400 and unknown sessions return 404. Both use a JSON `error` string.
