# Lab 09 · Local readiness exercise

**Scenario:** A running process loses database access and should report unavailable.

**Local drill:** point a separate test app at a SQLite file in a missing parent directory. Confirm that the health route returns 503, then use the healthy fixture and confirm 200. The integration test records both outcomes. The exercise does not affect application data.

**Root cause in the simulation:** the database path cannot be opened. The process can still accept HTTP connections.

**Follow-up:** probe /health after deployment, keep request logs structured, and have the team record timings and ownership during a live drill.
