# Pierloom viewport padding and page titles

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

Apps left and right viewport padding is half the previous desktop inset, matching the vertical gap around the app card. Centered header page titles are gone on Apps, Health, Reports, and Settings. The bottom navigation still names the current page.

## Source

- Base: `cto/pierloom-header-tool-labels-20261231` `200e6e64a3fee47608bef89ffd889c8a76f3b311`
- Branch: `cto/pierloom-viewport-padding-titles-20261231`
- Commit: `4e0f037086e717f7ab5350552b9e164357f8a586`
- Worktree: `/private/tmp/pierloom-viewport-padding-titles-20261231`
- Owner checkout was not edited.

## Change

- Desktop Apps `--app-frame-gutter` is 8px, so the card sits 16px from each side instead of 32px.
- Header page titles are no longer drawn. A visually hidden heading keeps the page name for assistive technology.
- Apps, Health, Reports, and Settings load `mobile-workspace.css?v=6` and `workspace-toolbar.js?v=2`.

## Tests

```
node --test tests/security/pierloom-header-tool-labels.test.cjs tests/security/pierloom-workspace-chevrons.test.cjs tests/security/v231-workspace-package.test.cjs
/usr/bin/python3 -m unittest tests.visuals.test_pierloom_app_library_browser.AppLibraryBrowser.test_sidebar_toggle_shares_the_apps_panel_left_edge tests.visuals.test_pierloom_app_library_browser.AppLibraryBrowser.test_page_title_tracks_content_and_centers_without_a_sidebar tests.visuals.test_v214_shared_shell_browser.SharedShellBrowser.test_header_tools_have_icons_and_accessible_names tests.visuals.test_v230_workspace_browser.WorkspaceExperience.test_shared_workspace_nav_marks_the_current_page
```

19 source checks passed. 4 browser checks passed.

## Canonical activation

- Preimages: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-viewport-padding-titles-20261231/`
- Live 900px Apps card inset is 16px left and right; the gap under the header is 13px
- Live Apps, Health, Reports, and Settings headers no longer show a centered page title
- Live 390px Apps keeps icon-only header tools and the app list
- Reports catalog still reports 330,629 files
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- Evidence: `/tmp/pierloom-inspect-20261230/viewport-padding-titles-verify.json`

## Rollback

Restore the HTML, CSS, and toolbar preimages from `activation-receipt-viewport-padding-titles-20261231`.

## Risks

- Wider windows still center the 1280px Apps frame, so the outer side space grows beyond 16px.
- Settings still hides Refresh, as before.
- The notifications bridge remains offline and was not started.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
