# Pierloom compact input touch size

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

Compact workspace text fields now use the 44px touch size. Apps search is 44px on phone and desktop widths.

## Source

- Base: `cto/pierloom-reports-search-20261230` `a47acddc78b2c8c22081cd3dc7cfa353c6c67e6a`
- Branch: `cto/pierloom-mobile-input-touch-20261230`
- Commit: `e9e70a1f39d7abef23b4d9e2723933bbb83ca949`
- Worktree: `/private/tmp/pierloom-mobile-input-touch-20261230`
- Owner checkout `/Users/leorami/Development/pierloom` was not edited.

## Why

The desktop input rule `body input:is(...):not([type=checkbox])` was more specific than the mobile rule `body input:is(...)`. Compact screens therefore kept 36px fields. Apps search CSS asked for 44px, but the shared 36px rule won.

## Change

- New hashed stylesheet `status/common.v230-f99c9bdad353.css` gives the mobile input rule the same `:not([type=checkbox])` strength as the desktop rule.
- New hashed script `status/common.v230-bd118ca65eba.js` loads that stylesheet.
- Apps, Health, Reports, and Settings now reference the new pair.
- `#librarySearch` is explicitly 44px so the Apps search field keeps that size on desktop too.
- Previous hashed assets remain in the tree and on the live overlay for open tabs.

## Tests

```
node --test tests/security/pierloom-mobile-input-touch.test.cjs tests/security/v222-calliope-consent-ui.test.cjs tests/security/v231-workspace-package.test.cjs tests/security/v216-release-lanes.test.cjs
```

19 passed, 0 failed.

## Canonical activation

Live overlay `status-four-pages-main-b87824e5` received the new hashed assets and the four workspace documents. Previous hashed CSS and JS were retained.

- Preimage and rollback: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-mobile-input-touch-20261230/`
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- 390px Apps search measured 44px, 16px type, no horizontal overflow
- Filtering Apps by `enc` still showed Encast
- Desktop Apps search measured 44px
- Reports search remained present and 44px on 390px; catalog still showed 330,629 reports
- Report file count remained 330,629

## Rollback

Restore `status.html`, `health.html`, `reports.html`, and `settings.html` from the activation receipt preimages. The previous hashed assets are still on the overlay.

## Risks

- Open tabs that already cached the previous hashed CSS keep 36px fields until reload. New page loads use the new hash.
- Login remains a separate document and was not part of this change.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
