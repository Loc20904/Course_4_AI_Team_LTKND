# Lab 07 · Security review

| Source | Finding | Severity | Implemented change |
|---|---|---|---|
| Source inspection | API lacked an explicit MIME-sniffing policy | Low | Send X-Content-Type-Options: nosniff |
| Source inspection | API lacked an explicit referrer policy | Low | Send Referrer-Policy: no-referrer |
| Source inspection | Unexpected error objects were sent to process logs | Medium | Emit a JSON event without raw errors or request data |

HTTP tests assert the headers. The security job checks for unsafe Prisma raw queries and stack traces in HTTP responses. The local demo permits shared writes and binds to loopback. Public launch requires an authorization review, durable storage and TLS.
