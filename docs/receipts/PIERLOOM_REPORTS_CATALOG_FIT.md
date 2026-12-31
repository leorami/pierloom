# Pierloom Reports catalog fit

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

Desktop Reports catalog rows now keep file names, types, and timestamps on one readable line. Compact screens still wrap names and keep 44px controls.

## Source

- Base: `cto/pierloom-workspace-chevrons-20261230` `7fd5eef8b65b1eb4a840524cb09904e2eedfafc7`
- Branch: `cto/pierloom-reports-catalog-fit-20261230`
- Commits: `570c23800d7d748df3ef4ae8a437bc5a178824c1`, `16ae7ac086c80dd45f952c93b8187ada87d5fd33`
- Worktree: `/private/tmp/pierloom-reports-catalog-fit-20261230`
- Owner checkout was not edited.

## Change

- `status/reports.html`: wider catalog column, fixed table layout, nowrap type and timestamps, ellipsis names with the full name on the control title.
- A follow-up kept the exact ISO timestamp fully visible after the first live check clipped it.
- `tests/security/pierloom-reports-catalog-fit.test.cjs` covers the desktop and compact rules.

## Tests

```
node --test tests/security/pierloom-reports-catalog-fit.test.cjs tests/security/reports-list-contract.test.cjs tests/security/v216-release-lanes.test.cjs tests/security/v231-workspace-package.test.cjs
```

52 passed, 0 failed.

## Canonical activation

- Preimage: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-reports-catalog-fit-20261230/reports.html.preimage`
- Live catalog still shows `Showing 1-10 of 330629 reports`
- Desktop name buttons measured 32px high with nowrap; `scan-apps` stayed on one line; exact timestamp `2026-12-23T16:50:34.192Z UTC` was fully visible
- Search for `health` returned 6 matching reports
- Compact 390px names remained 44px and wrapped
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- Evidence: `/tmp/pierloom-inspect-20261230/reports-catalog-fit-verify.json`

## Rollback

Restore `reports.html.preimage` onto the live status overlay.

## Risks

- Long desktop names are ellipsized; the full name remains on the button title and accessible name.
- Report retention and deletion were not performed.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
