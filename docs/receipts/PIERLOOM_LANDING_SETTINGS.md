# Pierloom public landing Settings card

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

The public landing page now sends the third workspace card to Settings. Signed-in owners who follow that card land on Settings instead of Apps.

## Source

- Base: `cto/pierloom-login-chevron-20261230` `e9b108587f9d0daca868ad75c0c317d55c0b79cc`
- Branch: `cto/pierloom-landing-settings-20261230`
- Commit: `878fc833a5ef28ee9a989f2d0b9fc37618e68538`
- Worktree: `/private/tmp/pierloom-landing-settings-20261230`
- Owner checkout was not edited.

## Change

- `status/index.html`: the retired Routes & configuration card is now Settings, with `Open settings` linking to `/admin/login?redirect=/status/settings.html`.
- `status/login.html`: subtitle now names applications, health, reports and settings.
- Tests: `tests/security/pierloom-landing-settings.test.cjs` and the public-entry browser assertion for the Settings link.

## Tests

```
node --test tests/security/pierloom-landing-settings.test.cjs tests/security/pierloom-login-chevron.test.cjs tests/security/login-pause-experience.test.mjs tests/security/login-redirect-same-origin.test.mjs tests/security/v216-release-lanes.test.cjs tests/security/security-release-integration.test.mjs tests/security/v231-workspace-package.test.cjs
/usr/bin/python3 -m pytest tests/visuals/test_public_entry_experience.py::PublicEntryExperienceTests::test_public_entry_truth_and_real_next_actions tests/visuals/test_public_entry_experience.py::PublicEntryExperienceTests::test_desktop_feature_actions_share_a_baseline tests/visuals/test_public_entry_experience.py::PublicEntryExperienceTests::test_pierloom_identity_preserves_public_entry_and_exact_mark
```

33 node tests passed. 3 public-entry browser tests passed.

## Canonical activation

- Preimages: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-landing-settings-20261230/`
- Live `/` shows Applications, Health & reports, and Settings
- Live login subtitle names the four workspace pages and still uses `>` when the password help is closed
- Open settings → login → `/status/settings.html` with Automatic route scans visible
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- Evidence: `/tmp/pierloom-inspect-20261230/landing-settings-verify.json`

## Rollback

Restore `index.html.preimage` onto the nginx status overlay, and restore `login.html.preimage` plus `api-login.html.preimage` onto the overlay and API candidate login files.

## Risks

- `/dashboard/` remains reachable for connect-app hashes; the public landing no longer advertises it.
- Notifications bridge is still not running.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
