# Pierloom Solar icons and Health evidence chips

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

Health card headings no longer show the evidence-state chips, including “Evidence available”. Workspace, Connect, login, and landing UI icons now use Solar Bold Duotone. The Pierloom brand mark and the Calliope heart mark stay as they were.

## Source

- Base: `cto/pierloom-card-headings-20261231` `0dff994c893779b9a4a6d7dbc3f2f7ad951bf19d`
- Branch: `cto/pierloom-solar-evidence-20261231`
- Commit: `cb4cdcb9ac96806f499f9184e0f6b1562545a84e`
- Worktree: `/private/tmp/pierloom-solar-evidence-20261231`
- Owner checkout was not edited.

## Change

- Health headings keep the title and description. The four heading chips are gone. `data-evidence-state` still records the read lane.
- `status/assets/workspace-solar.svg?v=2` now includes the remaining Solar symbols used by Apps, Health, Reports, Settings, Connect, login, and landing.
- Card headings, Apps controls, Calliope composer buttons, Connect setup icons, login lock, and landing feature icons reference that sprite.
- Settings loads `monitoring-settings.v232-0434d6eefcb6.js`. The scan heading uses the Solar pulse paths inside the shadow root.
- Shared header script is `common.v230-ce6f5b47dc77.js`. Previous hashed scripts remain on the overlay for open tabs.
- Shared card heading styles live in `status/workspace-surfaces.css?v=9`.

## Tests

```
node --test tests/design/health-evidence-visual.test.cjs tests/design/route-draft-illustration.test.cjs tests/security/pierloom-settings-draft-guard.test.cjs tests/security/pierloom-header-tool-labels.test.cjs tests/security/pierloom-conflict-card-layout.test.cjs tests/security/v162-secure-dashboard-truthful-actions.test.cjs tests/security/v214-shared-shell.test.cjs tests/security/pierloom-workspace-chevrons.test.cjs tests/security/v231-workspace-package.test.cjs
/usr/bin/python3 -m unittest tests.visuals.test_monitoring_settings_browser.MonitoringSettingsTests tests.visuals.test_v230_workspace_browser.WorkspaceExperience.test_shared_workspace_nav_marks_the_current_page tests.visuals.test_v231_integrated_workspace_browser.IntegratedWorkspace.test_header_badges_stay_circular_when_the_subtitle_wraps
```

45 source checks passed. 13 browser checks passed.

## Canonical activation

- Preimages: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-solar-evidence-20261231/`
- Live Health headings show the title and description with no “Evidence available” chip
- Live Apps, Health, Reports, Settings, Connect, login, and landing use Solar icons
- `/admin/login` is served from the Config API candidate, and that login page was updated with the overlay
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- Evidence: `/tmp/pierloom-inspect-20261230/solar-evidence-verify.json`

## Rollback

Restore the HTML, CSS, JS, sprite, dashboard, and API login preimages from `activation-receipt-solar-evidence-20261231`. The previous hashed scripts remain in place.

## Risks

- Lucide remains vendored because shared-shell tests still require the local script tag. Current workspace pages no longer place Lucide icons.
- The notifications bridge remains offline and was not started.
- Report files were not deleted.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
