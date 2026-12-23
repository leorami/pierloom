# Calliope: route diagnosis and approved fixes

Open Calliope on any Pierloom page and ask in plain words.

| Ask | What happens |
|---|---|
| "Run a fresh scan" or **Self-Check** | Every installed route is checked now and a new route report is saved |
| "Why is iwish down?" or **Diagnose** | One named cause, with the evidence for it and the next step |
| "What are the route conflicts?" | Which block is used and which is skipped |
| "What have you learned?" | Saved lessons and any fix that can still be undone |

## Causes she can name

Upstream name not found, connection refused, no answer in time, the app's own
server error, the app answered "not found", the route reaches a different app,
redirect loop, route not loaded by nginx, proxy error, no route installed, and a
name shared by several containers. When the evidence does not settle it she says
the cause is not established.

The checks are read-only: DNS and reverse DNS on the proxy network, a TCP
connect, and a `HEAD` request (confirmed with `GET` when an app rejects `HEAD`).
Hosts and ports come only from your own route files.

## Fixes

| Fix | When it is offered | Undo |
|---|---|---|
| Regenerate routes | Route files differ from the generated bundle | Restores the previous bundle |
| Reload nginx | A route on disk is not being served | Nothing to undo; no file changes |
| Next.js redirect repair | A redirect loop whose route file matches the reviewed repair | Restores the route file |

Each proposal shows the exact change. **Approve fix** works once, only for the
signed-in session that received it, and only if the files have not changed since.
Anything else is explained and left to you. She does not start, restart or edit
other projects.

## Lessons

After a verified fix, or when an app recovers on its own, she records the symptom,
cause, fix and proof in `.artifacts/calliope/lessons.json`. A repeat is
recognised and offered the same fix. Lessons are data: they never add a kind of
fix or skip your approval.

## The reload helper on your Mac

Approved fixes reload nginx through the settlement helper
(`scripts/rc2-supervised-mac-host-worker.cjs`), which only runs `nginx -t` and
`nginx -s reload`. If it is not running, **Approve fix** says so and changes
nothing.
