# Lab 09 · StudyMatch runbook

Use the local setup in [Final/README.md](../Final/README.md). Start the application and check GET http://127.0.0.1:3000/health. HTTP 200 with status ok indicates that the database probe succeeds. HTTP 503 indicates that the probe failed.

| Symptom | Check | Recovery |
|---|---|---|
| API unreachable | Look for server_started and confirm the localhost port | Restart the dev command after resolving a port conflict |
| Health returns 503 | Confirm the database path and access from the process environment | Restore access and run the documented migration if needed |
| Requests fail | Inspect http_request status and duration events | Re-run the relevant integration test and revert the offending change if required |

For a public release, first complete access control and provision TLS and durable storage, then record the actual production URLs and release SHA in the README.
