# Lab 08 · Bug hunt

The schedule endpoint ignored course query parameters. With PRO192 and CSD201 records present, the API list returned both regardless of the requested course.

The list handler called Prisma without a course condition. The fix validates an optional query, normalizes the code, then filters by exact match while preserving chronological order. The integration test uses records from two courses and checks that an incomplete code returns 400.
