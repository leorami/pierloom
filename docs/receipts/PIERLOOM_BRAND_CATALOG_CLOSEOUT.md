# Pierloom brand catalog closeout

**Date:** 2026-12-31
**Role:** COO-I
**Accepted product:** `1594a851cec0e54a6515123bdd718c2663add1c2`
**Accepted receipt before closeout:** `cff0ee48022a53c5eb3842fa7c3dbe88e0499397`
**Branch:** `cto/pierloom-brand-catalog-20261231`

## Acceptance binding

The owner accepted “the completed plan.” The last completed plan presented for review was the Origin app brand catalog. OWNER UAT PASS is recorded only for that revision.

Earlier stacked workspace changes remain DEVELOPMENT ACCEPTED. They are live because they are ancestors of the accepted tip. They are not OWNER UAT PASS.

## Gates

| Gate | Result |
| --- | --- |
| Engineering | PASS. Exporter tests 3/3. Catalog-join browser test passed. |
| Design | PASS. Live Apps shows authored names, logos, and themes. Constitution Timeline keeps the letter mark because its brand definition has no logo. |
| QA | PASS. Live desktop dark, desktop light, and 390px dark checks passed on `http://127.0.0.1:8080`. |
| Security | PASS. Unauthenticated catalog and `/status.json` still redirect to login. |
| Accessibility | PASS for the accepted brand display: names remain text, logos are decorative marks beside names, Constitution keeps a letter fallback. Native screen reader was not used. |
| Canonical runtime | PASS. One Compose project `rc1cutoverdisp`, health ok, overlay matches the accepted status pages, catalog 12 profiles / 11 marks. |
| Owner UAT | PASS for the brand-catalog revision only. |

Physical phone was not used. Playwright 390px was used.

## Retrospective

What worked: the live catalog failure was traced to the five-minute exporter, not the Apps renderer. Retaining the last valid brand stopped the empty catalog from wiping logos.

What we learned: a nested app-profiles mount can hide a complete overlay catalog. Owner-facing brand checks have to read the live mount, not only the Git overlay.

What remains: restore I Wish, lyra, and MXTK checkouts if those brands should refresh from source; add a Constitution logo only if that project authors one; keep the exporter from publishing a partial catalog.

## Outstanding pull requests

- PR 501 remains open. It is a stale roadmap note against the previous `main` tip.
- Older Designer-I and Experience PRs remain open. They target earlier `status.html` bases and were not merged.
- No in-flight engineer assignment was active.

## Separate release gates

Merge, main fast-forward, and production deploy were separately authorized by the owner on 2026-12-31. Recreating the Compose stack with `scripts/switch-to-production.sh` remains out of scope because the canonical runtime already serves production nginx and the accepted overlay.
