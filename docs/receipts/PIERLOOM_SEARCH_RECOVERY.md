# Pierloom search recovery

Canonical development base `92f60ca01730b708a59ef66f2cd7e148bd8f22aa`. Adapted the no-match recovery intent from [#459](https://github.com/leorami/pierloom/pull/459) and [#462](https://github.com/leorami/pierloom/pull/462) into the current Applications and Config files views. Both distinguish a query with zero results from an empty or unavailable report. The result-area Clear search action uses the same reset as the toolbar and returns focus to the search field. Existing matching and source boundaries remain, with a separator-only query treated as empty.

The focused Chromium regression reproduced both failures on the base and passed on the correction. All 28 tests in Integrated Workspace, First Use Recovery and Delivery Truth passed. Designer-I and COO-I inspected the full 1365px light and 320px dark private fixture screens, including the visible action, exact search field and historical scan caveat. Fixture captures: desktop `e5f48a972e0b4dcb5ed91617699bc38b42bde90b6cad9fdf2219d3a6907eaf9c`, compact `dfd2519560243fb9146c2a8d286c1d2fa46b2fc9589e5719778c48b5f64de776`.

Development source checks complete. Canonical verification, development acceptance, and owner review are tracked below after the related report-provenance correction. No pilot invitations or wider rollout.

## Preserve prior-report evidence during search and view changes

Continued from `b04ca950407a654512c334bd744cf6a086ec47e3`. A failed re-read already retained the report, but changing a filter replaced its failure warning with ordinary scan text while leaving the prior marker set. The correction protects the original warning and timestamp during rerenders of the same report. A successful re-read may replace it. No new report, permission, time inference or write is introduced.

RED reproduced loss of the warning after search. GREEN exercised search, clear, a Config files view change and a subsequent successful re-read. All 46 adjacent Chromium tests passed. QA-I independently passed both new regressions on Status SHA-256 `b810e2e7733d96a057ecd5ddf69b33089bfe4886f327ef6cd28b10e8d3e7addb`. Final fixture captures: desktop `f11f8a30a3c4661afbd6d7be2df45a15e8dc23593d7cf82c656e80e83e15dd7e`; compact dark `128f31b5daec52b156a8f38259c82dde4810a1ff687f99fedf90c9351b7b4525`.

## Development acceptance and local runtime

**Development accepted, owner review pending** for route search recovery and retained prior-report warnings. Engineering and independent QA passed the source-matched checks. Designer-I checked the complete desktop and compact frames, including the full warning and action below pinned controls.

Local canonical source `4f3ece63eff03e3ad2fa33e5e41daaba013caca5` from the dedicated branch. Protected main remains `92f60ca01730b708a59ef66f2cd7e148bd8f22aa`. Signed-in Chromium at 1365px and 320px loaded the exact live bytes and real report. A browser-isolated re-read failure at each size preserved the prior warning while filtering and clearing, and Clear returned focus. No write traffic reached the app. Health, anonymous access, Dashboard and configuration API checks passed. The stopped immediate rollback is `dev-proxy-hold-search-4f3ece6`. Owner checkout and data were preserved.

Priority for owner review: search recovery in both inventory views, followed by the warning persisting during search and view changes. Material limits: physical iPhone and private pilot are held; source branch has no production merge, and wider rollout remains held. Reviewed existing contributions #466 and #470. The active source already distinguishes HTTP responses, missing evidence, no response, malformed status and transport failure. Seven targeted source tests passed. Leave these overlapping PRs for integration disposition rather than repeat the implementation.
