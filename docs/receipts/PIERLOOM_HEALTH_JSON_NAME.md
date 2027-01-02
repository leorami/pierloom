# Pierloom Health JSON disclosure names

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

Health JSON disclosures announce only Saved Status JSON or Saved Routes JSON. The historical description stays visible and is the accessible description.

## Source

- Base: `cto/pierloom-saved-routes-json-20270101` `24158a7f5b701fee673a43c397d62da8bf1c6a61`
- Branch: `cto/pierloom-health-json-name-20270101`
- Product commit: `12e7ef99d7778abe1227f5b8a56c0b5d361570a7`
- Worktree: `/private/tmp/pierloom-health-json-name-20270101`
- Owner checkout was not edited.
- No Engineer-I was launched. COO-I executed implementation, tests, activation, and live qualification. Designer-I had already specified title-only names on the prior Saved Routes JSON cycle. QA-I was launched read-only against the pre-change page.

## Change

- `status/health.html` JSON `summary` elements use `aria-labelledby` the title and `aria-describedby` the description.
- Narrow Health summaries align to `flex-start` so a two-line heading does not collide with the chevron.

## Tests

```
node --test tests/security/v216-response-contract.test.cjs tests/security/v214-shared-shell.test.cjs tests/design/health-evidence-visual.test.cjs
```

20 passed, 0 failed on product commit `12e7ef99d7778abe1227f5b8a56c0b5d361570a7`.

Live `http://127.0.0.1:8080/status/health.html`:
- Accessibility names are Saved Status JSON and Saved Routes JSON
- Descriptions remain Historical status document and Historical routes document
- 390px summaries are 44px and keyboard-open
- Scan freshness still Older scan; snapshot freshness still Older snapshot
- Reports still shows 330,629 files
- `health.json` remained `{"status":"ok"}`

Evidence: `/tmp/pierloom-inspect-20270101/health-json-name-verify.json`

## Canonical activation

- Preimage SHA-256: `ecedc95dfddf7569029cea2a3400b385dcab0dd7c31506848be5ceb372fa333b`
- Live overlay SHA-256: `4affa5bcb6934a001f112e235906c7f7c24752dcd1ed39186324a5f2b92a4829`
- Live icon-border CSS was preserved and is not this product commit.
- `reports.html` and `status.html` were not rewritten.

## Rollback

Restore `health.html.preimage` from `activation-receipt-health-json-name-20270101` and mode 444.

## Owner review

Development accepted. Owner review pending.
