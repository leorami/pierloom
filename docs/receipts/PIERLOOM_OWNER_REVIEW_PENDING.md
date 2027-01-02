# Pierloom owner review record

Canonical local app: `http://127.0.0.1:8080`

## OWNER UAT PASS

### Health marks a stale status snapshot

- Branch: `cto/pierloom-health-snapshot-freshness-20270101`
- Product commit: `186be4c98e1a9e9ff9f355a76116ae30a01c144a`
- Receipt commit before closeout: `8770fc05825f1a2415770f1937a43ec68c3d2ca6`
- Worktree: `/private/tmp/pierloom-health-snapshot-freshness-20270101`
- Receipt: `docs/receipts/PIERLOOM_HEALTH_SNAPSHOT_FRESHNESS.md`
- Closeout: `docs/receipts/PIERLOOM_HEALTH_SNAPSHOT_FRESHNESS_CLOSEOUT.md`
- Owner acceptance: 2027-01-01, “I approve and accept the completed plan.”
- Scope: this Health snapshot-freshness outcome only
- Live: Health shows Snapshot time `2026-01-07T23:21:31.927Z` as Older snapshot. The JSON disclosure is titled Saved Status JSON. Scan freshness still reads Older scan.
- Evidence: `/tmp/pierloom-inspect-20270101/health-closeout-verify.json`
- Risk: Latest Routes JSON still uses Latest while the scan is from 2026-12-23. Live overlay later dropped the Health icon border; that CSS is not this accepted revision.
- Rollback: restore `health.html.preimage` from `activation-receipt-health-snapshot-freshness-20270101`

### Apps show each Origin app’s brand logo and theme

- Branch: `cto/pierloom-brand-catalog-20261231`
- Product commit: `1594a851cec0e54a6515123bdd718c2663add1c2`
- Receipt commit before closeout: `cff0ee48022a53c5eb3842fa7c3dbe88e0499397`
- Worktree: `/private/tmp/pierloom-brand-catalog-20261231`
- Receipt: `docs/receipts/PIERLOOM_BRAND_CATALOG.md`
- Owner acceptance: 2026-12-31, “I approve and accept the completed plan.”
- Scope: this brand-catalog outcome only
- Live: Apps shows authored names, logos, and light/dark accents for the 12 routed Origin apps. Constitution Timeline has a theme and no authored logo.
- Evidence: `/tmp/pierloom-inspect-20261230/brand-catalog-verify.json`
- Risk: I Wish, lyra, and MXTK keep the last exported brand because those checkouts are missing; Constitution Timeline has no logo in its brand definition
- Rollback: restore the catalog and exporter preimages from `activation-receipt-brand-catalog-20261231`

## 0. Health JSON disclosures announce the title only

- Branch: `cto/pierloom-health-json-name-20270101`
- Commit: `12e7ef99d7778abe1227f5b8a56c0b5d361570a7`
- Base: `cto/pierloom-saved-routes-json-20270101` `24158a7f5b701fee673a43c397d62da8bf1c6a61`
- Receipt: `docs/receipts/PIERLOOM_HEALTH_JSON_NAME.md`
- Live: Health JSON controls announce Saved Status JSON and Saved Routes JSON. Descriptions stay visible. Scan and snapshot freshness are unchanged.
- Status: DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Health titles the saved routes report Saved Routes JSON

- Branch: `cto/pierloom-saved-routes-json-20270101`
- Commit: `e8b7aa8fd6c3cf5dd359f9f5d19ff054d5dc130f`
- Base: `cto/pierloom-health-snapshot-freshness-20270101` `f23c68c50b3b5bb163861e6a8bf5e19c3950aa54`
- Receipt: `docs/receipts/PIERLOOM_SAVED_ROUTES_JSON.md`
- Live: Health shows Saved Routes JSON for the 2026-12-23 scan. Scan freshness still reads Older scan. Snapshot freshness still reads Older snapshot.
- Status: DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Reports catalog retries a busy read

- Branch: `cto/pierloom-reports-busy-retry-20261231`
- Commit: `96b2a8c49deee591f660c48749d16bc2802d230c`
- Base: `origin/main` `b3d19c9382becc33c287aa1e8da424c0194442bc`
- Receipt: `docs/receipts/PIERLOOM_REPORTS_BUSY_RETRY.md`
- Live: Reports shows 330,629 saved files. A second overlapping read keeps the catalog instead of reporting the API unavailable. Refresh after the first read is immediate.
- Status: DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Still awaiting owner review

These earlier stacked changes remain DEVELOPMENT ACCEPTED. They are ancestors of the accepted brand-catalog tip and are live on the canonical app. They are not OWNER UAT PASS.

## 1. Health evidence chips are gone, and the app uses Solar icons

- Branch: `cto/pierloom-solar-evidence-20261231`
- Commit: `cb4cdcb9ac96806f499f9184e0f6b1562545a84e`
- Worktree: `/private/tmp/pierloom-solar-evidence-20261231`
- Receipt: `docs/receipts/PIERLOOM_SOLAR_EVIDENCE.md`
- Live: Health headings no longer show “Evidence available”; Apps, Health, Reports, Settings, Connect, login, and landing use Solar icons
- Evidence: `/tmp/pierloom-inspect-20261230/solar-evidence-verify.json`
- Risk: Lucide remains vendored for existing shared-shell tests; current pages no longer place Lucide icons
- Rollback: restore preimages from `activation-receipt-solar-evidence-20261231`

## 2. Workspace cards show an icon, title, and aligned description

- Branch: `cto/pierloom-card-headings-20261231`
- Commit: `03a36b2b3452659155c616ca9751b2b023cc6dd7`
- Worktree: `/private/tmp/pierloom-card-headings-20261231`
- Receipt: `docs/receipts/PIERLOOM_CARD_HEADINGS.md`
- Live: Health, Reports, Settings, and Apps cards have a left icon, title, and smaller description aligned with the title; scan panel padding is 22px
- Evidence: `/tmp/pierloom-inspect-20261230/card-headings-verify.json`
- Risk: Apps application tiles keep their existing name and status layout
- Rollback: restore HTML, CSS, and monitoring preimages from `activation-receipt-card-headings-20261231`

## 3. Apps side padding matches the vertical gap, and header page titles are gone

- Branch: `cto/pierloom-viewport-padding-titles-20261231`
- Commit: `4e0f037086e717f7ab5350552b9e164357f8a586`
- Worktree: `/private/tmp/pierloom-viewport-padding-titles-20261231`
- Receipt: `docs/receipts/PIERLOOM_VIEWPORT_PADDING_TITLES.md`
- Live: 900px Apps card inset is 16px; Apps, Health, Reports, and Settings headers no longer show a centered page title
- Evidence: `/tmp/pierloom-inspect-20261230/viewport-padding-titles-verify.json`
- Risk: wider windows still center the 1280px Apps frame; Settings still hides Refresh
- Rollback: restore HTML, CSS, and toolbar preimages from `activation-receipt-viewport-padding-titles-20261231`

## 4. Wider windows show Refresh, Studio, theme, and Calliope labels beside the icons

- Branch: `cto/pierloom-header-tool-labels-20261231`
- Commit: `9a9c89a3ea0eb190d72521eb748b7e3abfc5b9d2`
- Worktree: `/private/tmp/pierloom-header-tool-labels-20261231`
- Receipt: `docs/receipts/PIERLOOM_HEADER_TOOL_LABELS.md`
- Live: 1365px Apps shows Refresh, Studio, Light mode, and Calliope with icons; 390px keeps icon-only controls
- Evidence: `/tmp/pierloom-inspect-20261230/header-tool-labels-verify.json`
- Risk: Settings still hides Refresh; no configuration was changed
- Rollback: restore HTML and CSS preimages from `activation-receipt-header-tool-labels-20261231`

## 5. Route Conflicts title stays on one line and open detail uses the full card

- Branch: `cto/pierloom-conflict-card-layout-20261230`
- Commit: `8c0d4e78165c19174033a28097273b3308bd58a2`
- Worktree: `/private/tmp/pierloom-conflict-card-layout-20261230`
- Receipt: `docs/receipts/PIERLOOM_CONFLICT_CARD_LAYOUT.md`
- Live: closed card shows `Route Conflicts` on one line; open detail uses the card width and still shows `/_next` and `/_next/`
- Evidence: `/tmp/pierloom-inspect-20261230/conflict-card-layout-verify.json`
- Risk: conflict evidence remains historical; no configuration was changed
- Rollback: restore `status.html.preimage` from `activation-receipt-conflict-card-layout-20261230`

## 6. Reports catalog keeps names, types, and timestamps on one line

- Branch: `cto/pierloom-reports-catalog-fit-20261230`
- Commit: `16ae7ac086c80dd45f952c93b8187ada87d5fd33`
- Worktree: `/private/tmp/pierloom-reports-catalog-fit-20261230`
- Receipt: `docs/receipts/PIERLOOM_REPORTS_CATALOG_FIT.md`
- Live: desktop rows no longer wrap `scan-apps`; exact timestamps are fully visible; catalog still reports 330,629 files; health search returned 6
- Evidence: `/tmp/pierloom-inspect-20261230/reports-catalog-fit-verify.json`
- Risk: long desktop names are ellipsized; full names remain on the control title
- Rollback: restore `reports.html.preimage` from `activation-receipt-reports-catalog-fit-20261230`

## 7. Workspace disclosures use right and down chevrons

- Branch: `cto/pierloom-workspace-chevrons-20261230`
- Commit: `36bc5155a5a1a0e708a7be804a65f811f084681e`
- Worktree: `/private/tmp/pierloom-workspace-chevrons-20261230`
- Receipt: `docs/receipts/PIERLOOM_WORKSPACE_CHEVRONS.md`
- Live: Apps Technical details, Studio, Health JSON, and Reports cleanup point right when closed and down when open
- Evidence: `/tmp/pierloom-inspect-20261230/workspace-chevrons-verify.json`
- Risk: cached `?v=5` stylesheets keep the previous markers until reload. Later cycles also updated `status.html` and `reports.html`
- Rollback: restore CSS from `activation-receipt-workspace-chevrons-20261230`; restore HTML from the latest activation that last wrote each file

## 8. Public landing opens Settings instead of the retired dashboard

- Branch: `cto/pierloom-landing-settings-20261230`
- Commit: `878fc833a5ef28ee9a989f2d0b9fc37618e68538`
- Worktree: `/private/tmp/pierloom-landing-settings-20261230`
- Receipt: `docs/receipts/PIERLOOM_LANDING_SETTINGS.md`
- Live: landing cards are Applications, Health & reports, and Settings; Open settings after sign-in lands on `/status/settings.html`
- Evidence: `/tmp/pierloom-inspect-20261230/landing-settings-verify.json`
- Risk: `/dashboard/` remains available for connect-app hashes
- Rollback: restore preimages in `activation-receipt-landing-settings-20261230`

## 9. Login disclosure uses right and down chevrons

- Branch: `cto/pierloom-login-chevron-20261230`
- Commit: `9ef3616239460959cd1d4e4a2fa2058de984353d`
- Worktree: `/private/tmp/pierloom-login-chevron-20261230`
- Receipt: `docs/receipts/PIERLOOM_LOGIN_CHEVRON.md`
- Live: closed password-help disclosure shows `>`; open shows `v` at 1365px and 390px
- Evidence: `/tmp/pierloom-inspect-20261230/login-chevron-verify.json`
- Risk: later landing cycle also updated login subtitle copy
- Rollback: restore login preimages only together with the later landing activation

## 10. Settings asks before discarding unsaved scan drafts

- Branch: `cto/pierloom-settings-draft-guard-20261230`
- Commit: `4feeb36d71cb6a666463b4276534f58a5bf73093`
- Worktree: `/private/tmp/pierloom-settings-draft-guard-20261230`
- Receipt: `docs/receipts/PIERLOOM_SETTINGS_DRAFT_GUARD.md`
- Live: changing the scan interval and clicking Apps stayed on Settings with an in-component prompt; leaving without saving kept the reported 30 s value
- Risk: tab close uses the native browser prompt. Later cycles also updated `settings.html` to load `workspace-surfaces.css?v=6`
- Rollback: restore `settings.html` from the latest activation that last wrote it

## 11. Compact workspace inputs use 44px touch size

- Branch: `cto/pierloom-mobile-input-touch-20261230`
- Commit: `e9e70a1f39d7abef23b4d9e2723933bbb83ca949`
- Worktree: `/private/tmp/pierloom-mobile-input-touch-20261230`
- Receipt: `docs/receipts/PIERLOOM_MOBILE_INPUT_TOUCH.md`
- Live: Apps search measured 44px at 390px and 1365px; Reports search remained available
- Evidence: `/tmp/pierloom-inspect-20261230/mobile-input-touch-verify.json`
- Risk: tabs that cached the previous hashed CSS keep 36px fields until reload
- Rollback: restore the four HTML files from the latest activation that last wrote them

## 12. Reports catalog search

- Branch: `cto/pierloom-reports-search-20261230`
- Commit: `c2452d3c03a2c6e931c162ee01857a7095c4cfdd`
- Worktree: `/private/tmp/pierloom-reports-search-20261230`
- Receipt: `docs/receipts/PIERLOOM_REPORTS_SEARCH.md`
- Live: search is active on the canonical Reports page
- Evidence: health search returned 6 files; `2026-11-03` returned 164 and kept the query on page 2; invalid path query returned 400; report count remained 330,629
- Risk: directory listing cost remains; retention/deletion was not performed
- Rollback: restore API preimages in `activation-receipt-reports-search-20261230` and restart `dev-proxy-config-api`; restore `reports.html` from the latest overlay activation

## 13. Retired Routes bookmarks return to Apps

- Branch: `cto/pierloom-routes-bookmark-20261230`
- Commit: `c4297b3ff5711cf469d88d55bb2d956258f40934`
- Worktree: `/private/tmp/pierloom-routes-bookmark-20261230`
- Receipt: `docs/receipts/PIERLOOM_ROUTES_BOOKMARK_RETURN.md`
- Live: signed-in `/routes` and login return from `/routes` land on Apps; `/routes.json` remains JSON
- Risk: clients that fetched `/routes` as inventory JSON must use `/routes.json`
- Rollback: restore preimages in `activation-receipt-routes-bookmark-20261230`, `nginx -t`, `nginx -s reload`

## 14. Not done

- Report retention or deletion of the 330,629 saved files
- OWNER UAT PASS for the earlier stacked workspace changes and for Reports busy-retry
- Merge of PR 501 and the older Designer-I / Experience pull requests
- Notifications bridge remains offline and was not started
