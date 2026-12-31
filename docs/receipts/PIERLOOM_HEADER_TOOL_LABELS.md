# Pierloom header tool labels

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

On windows 900px and wider, Refresh, Studio, Light mode or Dark mode, and Calliope show their labels beside the icons. Narrower windows keep the icon-only controls.

## Source

- Base: `cto/pierloom-conflict-card-layout-20261230` `7ab8de534bb1952ade8f6c7ccce5c9fc035e6ab0`
- Branch: `cto/pierloom-header-tool-labels-20261231`
- Commit: `9a9c89a3ea0eb190d72521eb748b7e3abfc5b9d2`
- Worktree: `/private/tmp/pierloom-header-tool-labels-20261231`
- Owner checkout was not edited.

## Change

- Shared header script `status/common.v230-e2cf678dba88.js` adds visible labels to Refresh, theme, and Calliope. The theme label follows the current mode: Light mode while dark, Dark mode while light.
- `status/mobile-workspace.css` lets those buttons grow with the label from 900px up, and hides the labels below that width.
- Apps, Health, Reports, and Settings load the new script and `mobile-workspace.css?v=5`.
- Previous hashed script `common.v230-bd118ca65eba.js` remains on the overlay for open tabs.

## Tests

```
node --test tests/security/pierloom-header-tool-labels.test.cjs tests/security/pierloom-workspace-chevrons.test.cjs tests/security/v162-secure-dashboard-truthful-actions.test.cjs tests/security/v216-release-lanes.test.cjs tests/security/v231-workspace-package.test.cjs
/usr/bin/python3 -m unittest tests.visuals.test_v214_shared_shell_browser.SharedShellBrowser.test_header_tools_have_icons_and_accessible_names tests.visuals.test_v214_shared_shell_browser.SharedShellBrowser.test_workspace_nav_and_brand_are_consistent_across_destinations tests.visuals.test_pierloom_app_library_browser.AppLibraryBrowser.test_shared_toolbar_is_compact_and_the_mark_follows_the_theme tests.visuals.test_v230_workspace_browser.WorkspaceExperience.test_shared_controls_keep_accurate_labels
```

27 source checks passed. 4 browser checks passed.

## Canonical activation

- Preimages: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-header-tool-labels-20261231/`
- Live 1365px Apps header shows Refresh, Studio, Light mode, and Calliope with icons
- Live 390px Apps header keeps the four icon-only controls
- Live theme click changed the wide label from Light mode to Dark mode
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- Evidence: `/tmp/pierloom-inspect-20261230/header-tool-labels-verify.json`

## Rollback

Restore the HTML and CSS preimages from `activation-receipt-header-tool-labels-20261231`. The previous hashed script remains in place.

## Risks

- Settings still hides Refresh, as before.
- The notifications bridge remains offline and was not started.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
