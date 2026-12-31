# Pierloom card headings and scan spacing

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

Workspace cards on Health, Reports, Settings, and Apps show a left icon, a title, and a short description in a smaller font. The description lines up with the title, not the icon. The automatic route scans card uses the same heading and more padding and gaps.

## Source

- Base: `cto/pierloom-viewport-padding-titles-20261231` `a85466401df5fbbb1998211840cc786df9d214a4`
- Branch: `cto/pierloom-card-headings-20261231`
- Commit: `03a36b2b3452659155c616ca9751b2b023cc6dd7`
- Worktree: `/private/tmp/pierloom-card-headings-20261231`
- Owner checkout was not edited.

## Change

- Shared card heading styles live in `status/workspace-surfaces.css?v=8`.
- Health, Reports, and Settings cards that lacked an icon or description now have both.
- Apps Workspace evidence, Applications, and Route Conflicts show their descriptions again. Route Conflicts keeps the title on one line.
- Settings loads `monitoring-settings.v232-e9ed434eae9f.js`. The scan icon sits left of the title, and the panel padding is 22px.
- Previous hashed script `monitoring-settings.v232-d5542504c59d.js` remains on the overlay for open tabs.

## Tests

```
node --test tests/design/health-evidence-visual.test.cjs tests/security/pierloom-settings-draft-guard.test.cjs tests/security/pierloom-header-tool-labels.test.cjs tests/security/pierloom-conflict-card-layout.test.cjs tests/security/v231-workspace-package.test.cjs
/usr/bin/python3 -m unittest tests.visuals.test_monitoring_settings_browser.MonitoringSettingsTests tests.visuals.test_v230_workspace_browser.WorkspaceExperience.test_shared_workspace_nav_marks_the_current_page tests.visuals.test_v231_integrated_workspace_browser.IntegratedWorkspace.test_header_badges_stay_circular_when_the_subtitle_wraps
```

28 source checks passed. 13 browser checks passed.

## Canonical activation

- Preimages: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-card-headings-20261231/`
- Live Health, Reports, Settings, and Apps cards have a left icon, title, and smaller description aligned with the title
- Live automatic route scans panel padding is 22px
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- Evidence: `/tmp/pierloom-inspect-20261230/card-headings-verify.json`

## Rollback

Restore the HTML, CSS, and monitoring preimages from `activation-receipt-card-headings-20261231`. The previous hashed settings script remains in place.

## Risks

- Application tiles on Apps keep their existing name, route, and status layout.
- The notifications bridge remains offline and was not started.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
