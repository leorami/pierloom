# Pierloom Health snapshot freshness

**Assignment:** PIERLOOM-HEALTH-SNAPSHOT-FRESHNESS-20270101
**Role:** COO-I executing as primary; Designer-I and QA-I consulted read-only
**Base:** `cto/pierloom-reports-busy-retry-20261231` `e09432ff1e6945d0287c029efaff6b404dd8c185`
**Accepted main:** `b3d19c9382becc33c287aa1e8da424c0194442bc`

## Outcome

The owner opening Health can tell whether the saved status snapshot is recent or old. A year-old snapshot is no longer titled Latest.

## Why now

Live Health on 2027-01-01 shows Snapshot time `2026-01-07T23:21:31.927Z` and a JSON disclosure titled Latest Status JSON. The scan card already marks an older scan. The snapshot card does not.

## Acceptance

- Snapshot card shows Freshness: Recent snapshot, Older snapshot, or Unknown
- The 15-minute rule matches scan freshness
- Missing, invalid, or future snapshot times stay Unknown
- JSON disclosure title is Saved Status JSON
- Scan freshness grammar is unchanged
- No report files are deleted
- Canonical app remains `http://127.0.0.1:8080`
- Owner checkout stays untouched

## Non-goals

- Regenerating `health-latest.json`
- Starting automatic scans or the notifications bridge
- Merge, deploy, or report retention

## Stop

Stop after this one Health outcome. Do not start another roadmap cycle.
