# Pierloom Route Conflicts card layout

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

The Route Conflicts heading stays on one line. Opening conflict review now uses the full card width.

## Source

- Base: `cto/pierloom-reports-catalog-fit-20261230` `8ad5357fca05efdc03013018a86d04b8e56c06dd`
- Branch: `cto/pierloom-conflict-card-layout-20261230`
- Commit: `8c0d4e78165c19174033a28097273b3308bd58a2`
- Worktree: `/private/tmp/pierloom-conflict-card-layout-20261230`
- Owner checkout was not edited.

## Change

- `status/status.html`: the conflict title does not wrap; the header keeps its intrinsic width; open `#conflictDetail` takes the full card width.
- `tests/security/pierloom-conflict-card-layout.test.cjs` covers those rules.

## Tests

```
node --test tests/security/pierloom-conflict-card-layout.test.cjs tests/security/v216-release-lanes.test.cjs tests/security/v231-workspace-package.test.cjs
```

17 passed, 0 failed.

## Canonical activation

- Preimage: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-conflict-card-layout-20261230/status.html.preimage`
- Live closed card shows `Route Conflicts` on one line with Help Me, Dismiss, and Review conflict detail
- Live open detail measured 1188px of a 1216px card and still showed `/_next` and `/_next/`
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- Evidence: `/tmp/pierloom-inspect-20261230/conflict-card-layout-verify.json`

## Rollback

Restore `status.html.preimage` onto the live status overlay.

## Risks

- Conflict evidence remains historical. No configuration was changed.
- The notifications bridge remains offline and was not started.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
