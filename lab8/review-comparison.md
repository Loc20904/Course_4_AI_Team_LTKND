# Lab 08 · Review comparison

Scope is the StudyMatch schedule API and its integration tests. This is one AI review sample. Human review counts and overlap are pending an actual cross-team review.

| Example | AI review observation | Verification |
|---|---|---|
| Course filtering | The UI can filter locally, while a direct API consumer had no course query | Check one matching course, one other course and an invalid course |
| Logging | A raw error object can include internals | Review the fixed event payload |
| Readiness | Process startup alone gives no database readiness signal | Check that /health returns a result based on the database probe |

For the team comparison, count findings from each reviewer independently, record overlap, and keep a finding only when its behavior can be tied to the diff or a test.
