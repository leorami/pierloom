# Pierloom Reports catalog busy retry

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

Reports keeps the catalog visible when a second list read arrives while the first is still running. A repeated read no longer has to rescan all 330,629 saved files. No report files were deleted.

## Source

- Base: `origin/main` `b3d19c9382becc33c287aa1e8da424c0194442bc`
- Branch: `cto/pierloom-reports-busy-retry-20261231`
- Commit: `96b2a8c49deee591f660c48749d16bc2802d230c`
- Worktree: `/private/tmp/pierloom-reports-busy-retry-20261231`
- Owner checkout was not edited.
- No Engineer-I was launched. CTO-I executed the implementation, tests, and live qualification.

## Change

- `status/reports.html` retries a busy or intercepted 503 catalog read and keeps the loading state instead of showing “The report catalog is unavailable.”
- `utils/reports-list-catalog.cjs` reuses the last directory listing while the reports folder modification time is unchanged.

## Tests

```
node --test tests/security/reports-list-contract.test.cjs tests/security/pierloom-reports-catalog-fit.test.cjs
```

38 passed, 0 failed.

Live `http://127.0.0.1:8080/status/reports.html`:
- First load showed `Showing 1-10 of 330629 reports` in 2394 ms
- Refresh completed in 39 ms
- Search `health` showed 6 matching reports
- Overlapping reloads still showed the catalog
- 390px dark showed the same catalog
- Report count remained 330,629
- `health.json` remained `{"status":"ok"}`

Evidence: `/tmp/pierloom-inspect-20261230/reports-busy-retry-verify.json`

## Canonical activation

- Preimages: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-reports-busy-retry-20261231/`
- Live page: status overlay `reports.html`
- Live API: `api-003notifrev20261224/candidate/utils/reports-list-catalog.cjs`
- `dev-proxy-config-api` was restarted. The proxy still reached the API. Nginx was not reloaded.

## Rollback

Restore the two preimages, then restart `dev-proxy-config-api`.

## Risks

- Automatic route scans remain off. The last scan is still 2026-12-23.
- The notifications bridge remains offline and was not started.
- This branch is not merged.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
