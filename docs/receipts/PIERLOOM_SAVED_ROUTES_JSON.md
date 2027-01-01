# Pierloom Saved Routes JSON

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

Health titles the saved routes report Saved Routes JSON. A 2026-12-23 scan is no longer called Latest.

## Source

- Base: `cto/pierloom-health-snapshot-freshness-20270101` `f23c68c50b3b5bb163861e6a8bf5e19c3950aa54`
- Accepted Health freshness product: `186be4c98e1a9e9ff9f355a76116ae30a01c144a`
- Branch: `cto/pierloom-saved-routes-json-20270101`
- Product commit: `e8b7aa8fd6c3cf5dd359f9f5d19ff054d5dc130f`
- Worktree: `/private/tmp/pierloom-saved-routes-json-20270101`
- Owner checkout was not edited.
- No Engineer-I was launched. COO-I executed implementation, tests, activation, and live qualification. Designer-I and QA-I were launched read-only against the pre-change page and had not returned at close of this outcome.

## Change

- `status/health.html` titles the routes disclosure Saved Routes JSON with description Historical routes document.

## Tests

```
node --test tests/security/v216-response-contract.test.cjs tests/security/v214-shared-shell.test.cjs tests/design/health-evidence-visual.test.cjs
```

20 passed, 0 failed on product commit `e8b7aa8fd6c3cf5dd359f9f5d19ff054d5dc130f`.

Live `http://127.0.0.1:8080/status/health.html`:
- Saved Routes JSON opens the 2026-12-23 document
- Latest Routes JSON is gone
- Scan freshness still reads Older scan
- Snapshot freshness still reads Older snapshot
- 1100px and 390px have no horizontal overflow
- Reports still shows 330,629 files
- `health.json` remained `{"status":"ok"}`

Evidence: `/tmp/pierloom-inspect-20270101/health-saved-routes-verify.json`

## Canonical activation

- Preimage: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-saved-routes-json-20270101/health.html.preimage`
- Preimage SHA-256: `5202e42f3439b74e1066e30e019c34fe40ebcca937e4ee59b55bda15c9683dba`
- Live overlay SHA-256: `ecedc95dfddf7569029cea2a3400b385dcab0dd7c31506848be5ceb372fa333b`
- Live icon-border CSS (`border:0` on evidence-role-icon) was preserved and is not this product commit.
- `reports.html` and `status.html` were not rewritten.

## Rollback

Restore `health.html.preimage` onto the status overlay and restore file mode 444.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
