# Pierloom Health snapshot freshness

**Lifecycle:** OWNER UAT PASS for product `186be4c98e1a9e9ff9f355a76116ae30a01c144a` and receipt `8770fc05825f1a2415770f1937a43ec68c3d2ca6`.

## Outcome

Health now marks whether the saved status snapshot is recent or old, using the same 15-minute rule as the scan report. A year-old snapshot is no longer titled Latest.

## Source

- Base: `cto/pierloom-reports-busy-retry-20261231` `e09432ff1e6945d0287c029efaff6b404dd8c185`
- Accepted main: `b3d19c9382becc33c287aa1e8da424c0194442bc`
- Branch: `cto/pierloom-health-snapshot-freshness-20270101`
- Product commit: `186be4c98e1a9e9ff9f355a76116ae30a01c144a`
- Worktree: `/private/tmp/pierloom-health-snapshot-freshness-20270101`
- Owner checkout was not edited.
- No Engineer-I was launched. COO-I executed the implementation, tests, activation, and live qualification. Designer-I and QA-I were consulted read-only against the pre-change page.

## Change

- `status/health.html` adds a Freshness row on the snapshot card: Recent snapshot, Older snapshot, or Unknown.
- Missing, invalid, or future `generatedAt` stays Unknown. A re-read paints Reading… in that row.
- The JSON disclosure is titled Saved Status JSON, with description Historical status document.

## Tests

```
node --test tests/security/v216-response-contract.test.cjs tests/security/v214-shared-shell.test.cjs tests/design/health-evidence-visual.test.cjs
```

20 passed, 0 failed on product commit `186be4c98e1a9e9ff9f355a76116ae30a01c144a`.

Live `http://127.0.0.1:8080/status/health.html`:
- Snapshot time `2026-01-07T23:21:31.927Z` reads Older snapshot
- Scan time `2026-12-23T16:50:34.163Z` still reads Older scan
- Saved Status JSON opens and shows the 2026-01-07 document
- 1100px and 390px have no horizontal overflow
- On 390px the Freshness row is reachable by scrolling and stays above the tab bar
- Keyboard focus opens Saved Status JSON
- Reports still shows 330,629 files
- `health.json` remained `{"status":"ok"}`

Evidence: `/tmp/pierloom-inspect-20270101/health-freshness-verify.json`

## Canonical activation

- Preimage: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-health-snapshot-freshness-20270101/health.html.preimage`
- Preimage SHA-256: `dc37003292c087a253f0eae8eba2f8e6b9b1c933cc1ee8a8988652f1c8f4f045`
- Live overlay: `status-four-pages-main-b87824e5/health.html`
- Activated SHA-256: `c49a7ecb7517488f400d299f9a999d14cd10493d24f995f3c7fb47f6ad177024`
- `reports.html` and `status.html` were not rewritten. Nginx was not reloaded.

## Rollback

Restore `health.html.preimage` onto the status overlay and restore file mode 444.

## Risks

- Latest Routes JSON still uses Latest while the scan is from 2026-12-23. That sibling copy was outside this outcome.
- Automatic route scans remain off. The last scan is still 2026-12-23.
- The notifications bridge remains offline and was not started.
- This branch is not merged.

## Owner review

Owner acceptance 2027-01-01: “I approve and accept the completed plan.” OWNER UAT PASS for this Health snapshot-freshness revision only. Closeout: `docs/receipts/PIERLOOM_HEALTH_SNAPSHOT_FRESHNESS_CLOSEOUT.md`.
