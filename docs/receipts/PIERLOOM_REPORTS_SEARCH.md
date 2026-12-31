# Pierloom Reports catalog search

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

The Reports catalog can be filtered by file name. The 330,629 saved report files were left in place.

## Source

- Base: `origin/main` `ae549951efdfab20c7ffbf6413b1b73ef1f6bf98`
- Branch: `cto/pierloom-reports-search-20261230`
- Commit: `c2452d3c03a2c6e931c162ee01857a7095c4cfdd`
- Worktree: `/private/tmp/pierloom-reports-search-20261230`
- Owner checkout `/Users/leorami/Development/pierloom` was left dirty on stale `master` and was not edited.

## Why

Live inspection on 2026-12-30 showed Reports paging 10 of 330,629 files with no search. Finding a health report or a scan from a given day required paging through the catalog. Deleting owner reports is an owner decision and was not done.

## Change

- `utils/reports-list-catalog.cjs`: optional `q` name filter, applied after directory listing and before the 5,000-entry window. Invalid queries fail closed with `REPORTS_QUERY_INVALID` before directory IO.
- `utils/proxyConfigAPI.js`: invalid report search returns HTTP 400.
- `status/reports.html`: Search reports field, Search, and Clear. Query is preserved across pagination and header re-read. Empty search results say no matching reports. Mobile search controls are 44px.

The live Config API file was patched only in the reports/list status mapping. The live candidate also contains `timeoutMs:30000` that is not on `origin/main`; that live-only difference was preserved.

## Tests

```
node --test tests/security/reports-list-contract.test.cjs tests/security/pierloom-reports-evidence.test.cjs tests/security/v231-report-read-boundary.test.cjs
```

45 passed, 0 failed.

Related Reports page contracts also passed: 49/49 across identity, comparison, retention, and report-read suites.

## Canonical activation

Live proxy `http://127.0.0.1:8080`. Catalog module, reports page, and the reports/list 400 mapping were installed on the existing overlays. `dev-proxy-config-api` was restarted. Report files were not deleted.

- Preimage and rollback: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-reports-search-20261230/`
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- Unauthenticated `/reports` still redirects to login
- Signed-in catalog still showed `Showing 1-10 of 330629 reports`
- Search `health` showed 6 matching reports
- Search `2026-12-23` returned 5 scans
- Search `2026-11-03` returned 164 matches; page 2 kept the query
- Search `no-such-report-xyz` showed `No matching reports`
- Invalid `q=../etc/passwd` returned HTTP 400 `REPORTS_QUERY_INVALID`
- After activation the reports directory still contained 330,629 files: 330,623 scan-apps and 6 health
- 390px search field measured 44px with no horizontal overflow

## Rollback

Restore the three preimages from the activation receipt directory, restore read-only modes, then `docker restart dev-proxy-config-api`.

## Risks

- Search still lists the reports directory, so a broad query remains as slow as an ordinary catalog read.
- A query that matches more than 5,000 timestamped names still uses newest-first windowing.
- Clients that ignore `q` continue to receive the unfiltered catalog.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
