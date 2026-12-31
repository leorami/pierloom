# Pierloom login disclosure chevrons

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

The login password-help disclosure now uses a right chevron when closed and a down chevron when open.

## Source

- Base: `cto/pierloom-settings-draft-guard-20261230` `21ef7be4a63383013aee0f3731abf1bcdafd538e`
- Branch: `cto/pierloom-login-chevron-20261230`
- Commit: `9ef3616239460959cd1d4e4a2fa2058de984353d`
- Worktree: `/private/tmp/pierloom-login-chevron-20261230`
- Owner checkout was not edited.

## Change

- `status/login.html`: closed `summary::after` is `>`; open is `v`. Plus and minus markers were removed.
- `tests/security/pierloom-login-chevron.test.cjs` asserts the Origin chevron grammar.
- `tests/release-lanes.json` registers the new test.

## Tests

```
node --test tests/security/pierloom-login-chevron.test.cjs tests/security/login-pause-experience.test.mjs tests/security/login-redirect-same-origin.test.mjs tests/security/v216-release-lanes.test.cjs tests/security/v231-workspace-package.test.cjs tests/security/security-release-integration.test.mjs tests/security/v234-managed-workspace-snapshot.test.cjs
```

36 passed, 0 failed.

## Canonical activation

`/admin/login` is served by the Config API from `api-003notifrev20261224/candidate/status/login.html`. The nginx status overlay copy was updated to the same bytes.

- Preimages: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-login-chevron-20261230/`
- Live closed disclosure computed `>` at 1365px and 390px
- Live open disclosure computed `v` and showed the password-help copy
- Sign-in form remained present
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- Evidence: `/tmp/pierloom-inspect-20261230/login-chevron-verify.json`

## Rollback

Restore `api-login.html.preimage` onto the API candidate `status/login.html` and `login.html.preimage` onto the nginx status overlay. No API restart is required; the API reads `login.html` on each GET.

## Risks

- Login subtitle still mentions retired routes. That copy was left unchanged in this outcome.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
