# Pierloom Settings unsaved scan draft guard

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

Editing automatic scan settings and then opening another workspace page now asks inside the Settings component before the draft is discarded.

## Source

- Base: `cto/pierloom-mobile-input-touch-20261230` `1daee3c1479ff9589f7e4305cdac449c5e129f83`
- Branch: `cto/pierloom-settings-draft-guard-20261230`
- Commit: `4feeb36d71cb6a666463b4276534f58a5bf73093`
- Worktree: `/private/tmp/pierloom-settings-draft-guard-20261230`
- Owner checkout was not edited.

## Change

- `status/monitoring-settings.js` and hashed `status/monitoring-settings.v232-d5542504c59d.js`: if the scan draft differs from the reported configuration, in-app navigation is held and the component shows Stay on Settings / Leave without saving. Tab close uses the browser leave prompt.
- `status/settings.html` loads the new hashed component. The previous hashed file remains for open tabs.
- Leaving without saving does not write settings.

## Tests

```
node --test tests/security/pierloom-settings-draft-guard.test.cjs tests/security/pierloom-autoscan-deadline.test.cjs tests/security/v231-workspace-package.test.cjs
```

27 passed, 0 failed.

## Canonical activation

- Preimage: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-settings-draft-guard-20261230/`
- Live Settings loaded `monitoring-settings.v232-d5542504c59d.js`
- Reported configuration remained `Disabled · 30 s`
- Changing the interval to 45 and clicking Apps kept the page on Settings and showed the in-component leave prompt
- Stay on Settings kept the draft
- Leave without saving opened Apps
- Re-reading Settings still showed interval 30
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`

## Rollback

Restore `settings.html.preimage` onto the live status overlay. The previous hashed monitoring script remains on the overlay.

## Risks

- Browser tab close uses the native leave prompt, which cannot be fully restyled.
- Notifications drafts are not part of this change; the notifications bridge is currently not running.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
