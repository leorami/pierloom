# Pierloom Origin app brand catalog

**Lifecycle:** OWNER UAT PASS for product `1594a851cec0e54a6515123bdd718c2663add1c2` and receipt `cff0ee48022a53c5eb3842fa7c3dbe88e0499397`.

## Outcome

Apps now shows each routed Origin app’s authored name, logo, and light/dark theme from its brand definition. The live catalog had been emptied by the five-minute profile sync, so the library fell back to route names and letter marks.

## Source

- Base: `cto/pierloom-solar-evidence-20261231` `d90184f9d6bf16b74a2da683ee4c2874f8525481`
- Branch: `cto/pierloom-brand-catalog-20261231`
- Commit: `1594a851cec0e54a6515123bdd718c2663add1c2`
- Worktree: `/private/tmp/pierloom-brand-catalog-20261231`
- Owner checkout was not edited.

## Change

- `scripts/export-app-profiles.py` reads each approved checkout’s committed `ORIGIN_PROJECT_EXPERIENCE.json` and brand artwork, then writes `/status/app-profiles/catalog.json`.
- A failed or missing checkout keeps the previous valid brand for that route instead of dropping it.
- An empty refresh no longer replaces a catalog that still has profiles.
- Git reads wait up to 20 seconds and skip optional locks, so a slow LaunchAgent run is less likely to publish a partial catalog.
- I Wish, lyra, and MXTK keep their last exported logo and theme because those checkouts are no longer in `/Users/leorami/Development`.
- Constitution Timeline keeps its authored blue theme. Its brand definition has no logo, so the library still uses the letter mark.

## Tests

```
/usr/bin/python3 tests/security/test_pierloom_app_profile_export.py
/usr/bin/python3 -m unittest tests.visuals.test_pierloom_app_library_browser.AppLibraryBrowser.test_exact_catalog_join_and_technical_navigation
node /tmp/pierloom-inspect-20261230/verify-brand-catalog.cjs
```

3 exporter checks passed. 1 catalog-join browser check passed. Live Apps at 1100px dark, 1100px light, and 390px dark showed 12 branded names and 12 themes. 11 apps showed logos. Logan.ai’s profile showed the logo, summary, and `#82D4C2` accent. Constitution Timeline’s profile showed the `#2463EB` accent and no logo.

## Canonical activation

- Preimages: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-brand-catalog-20261231/`
- Live catalog: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/status-search-fit-e6e784f/app-profiles/catalog.json`
- The existing `com.leorami.pierloom.app-profile-sync` job now runs the repaired exporter against that catalog.
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- Evidence: `/tmp/pierloom-inspect-20261230/brand-catalog-verify.json`

## Rollback

Restore `catalog.preimage.json` and `export-aperture-app-profiles-e6e784f.py.preimage` from `activation-receipt-brand-catalog-20261231`.

## Risks

- Constitution Timeline has no authored logo in `ORIGIN_PROJECT_EXPERIENCE.json`.
- I Wish, lyra, and MXTK brands are retained from the last complete export until those checkouts return.
- Aperture is not a routed Pierloom app, so it is not in this catalog.
- The notifications bridge remains offline and was not started.
- Report files were not deleted.

## Owner review

On 2026-12-31 the owner wrote: “I approve and accept the completed plan.” That acceptance binds to this brand-catalog outcome, the last completed plan presented for review, at product `1594a851cec0e54a6515123bdd718c2663add1c2`.

Closeout re-verification on the canonical app `http://127.0.0.1:8080`:
- 3 exporter checks passed
- 1 catalog-join browser check passed
- Live Apps at 1100px dark, 1100px light, and 390px dark showed the 12 branded names and themes
- Logan.ai’s profile showed the logo, summary, and `#82D4C2` accent
- Constitution Timeline’s profile showed `#2463EB` and no logo
- Unauthenticated `/status/app-profiles/catalog.json` still redirected to login
- `health.json` remained `{"status":"ok"}`

OWNER UAT PASS applies only to this accepted brand-catalog revision. Earlier stacked workspace changes remain DEVELOPMENT ACCEPTED unless separately accepted. A physical phone and a native screen reader were not used; Playwright covered 390px.

## Separate release gates

Owner acceptance does not by itself merge, publish, or recreate the runtime. The owner separately authorized merge, main fast-forward, and production deploy for this closeout.
