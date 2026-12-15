# REL-02 integrated production candidate

**Lifecycle:** RETURNED / STOPPED  
**Activation:** not performed. The running proxy was not replaced, nginx was not reloaded, and this branch was not merged.

## Source

| Item | Value |
| --- | --- |
| Integration base | `engineer/pierloom-permanent-identity-20261211` `d6abb0b3be1f71cc1b50a13ce988489376cc8cb3` |
| Accepted product parent | `9eefd3f3f4c601797e3e670ad8838731300e6fa0` |
| REL-01 product | `3b50542729ec0e301f01ddf87b4954793c171b7f` (PR #442, tip `88845e98063b182012d48b9d43265b221643bdb9`) |
| REL-02 product | `185e023eb38dbc8fffcbf46aa283ea9f71cfb27f` (PR #437, tip `33cde58d09aa8eee0813948ba337cc3183c65fe8`) |
| This product SHA | `47c36bd672ff62409e0740fb0afacd4db1b58fb5` |
| Protected `main` | `590bcf2a980b434f533ddacac43a24a777a933e7` |
| Left out | REL-03 drafts #438, #440, #443 and the designer/experience stack through #436. #415 and #417 were already on `9eefd3f` and were not copied again |

The two product commits were applied onto the shared base. The only later product edits are the worktree screenshot directory and a two-pixel inset so the review footer stays inside a short enlarged dialog. Documentation commits from #442 and #437 were not replayed.

## status.html provenance

Read on 2026-12-14 from the running proxy mount, not from the dirty owner checkout.

| Copy | SHA-256 | Git blob |
| --- | --- | --- |
| Live mount `…/rel01-9eefd3f3f4c601797e3e670ad8838731300e6fa0/status/status.html` | `9453cd59225727e413a06a52aa26b189f1aa4198194274e40326b8cb37c43daa` | `3c0e69995525c6c789f7fc34bf5b54afaae868ba` |
| `9eefd3f` and `d6abb0b3` `status/status.html` | `e2fd821b878c0598a174702106ddc64499bf1b179178bf0ce63b550c7f59e295` | `85dd7dd9b03287684f417246df59e5372ec6014f` |
| This candidate (same blob as REL-01 `3b505427`) | qualified source, not the live file | `d13a9d0ebeaeeaca914866a2025b32969ffd22e0` |
| Dirty owner checkout | `d69fbbd83d7215c4e447f94e6ffbe217f41252779b789ea7da330d8e3b48d196` | not used |

`git rev-list --all --objects` and `git log --find-object` do not contain blob `3c0e69995525c6c789f7fc34bf5b54afaae868ba`. The live file is an uncommitted snapshot edit. Its mtime is 2026-12-14 03:00:15. The same snapshot's `dashboard/public/index.html` and `status/common.v230-e33b10aaa0b4.css` still match `9eefd3f`.

Against `9eefd3f`, the live file removes the local-AI consent checkbox, sets `localModelRequested` to `true` for every Ask, sends Diagnose through `window.runCalliopeHealth`, drops the repair-intent early return, and can queue another Ask after a verified observation. The candidate keeps the qualified REL-01 file, including `aiLocalModelConsent`. The live mount was not copied in and was not reverted.

## What the candidate keeps

Check Route shows one connection figure. Saved application, route, proxy, and destination are `configured` or `unknown`. `verified` requires no healing, `ok`, `summary.reachable`, `summary.mode === LOCAL_HTTP_HEAD_ONLY`, and the same route. The destination is never verified. A 503 local HEAD is `observed`. A closed port is `unavailable`.

```javascript
// dashboard/public/index.html
const verified = !unauthorized
  && audit.ok === true
  && summary.reachable === true
  && summary.mode === 'LOCAL_HTTP_HEAD_ONLY'
  && summary.route === route
  && route.length > 0;
```

Install stays behind the existing review. The route modal stays draft-only. `ai/audit` is still the single check body, and `routeCheckPending` still ignores a second request. Native radios and checkboxes follow the theme. The Routes dialog scrolls its body. The header stays `overflow: visible` at the qualified desktop and 390 widths, and the dialog has `min-height: 0` plus `padding-bottom: 2px` so the footer remains inside a 320×640 enlarged view.

## Proof

Node v25.9.0, assignment set of identity, route review, connection visibility, design route/report/health/conflict, truthful dashboard actions, v212, v215, v216, v221, v222, v224, v231, and v236 integrity: 180 pass, 0 fail. The local HEAD proof opened real servers: 200 verified, 503 observed, closed port unavailable. The destination stayed `configured`.

Python 3.13 Playwright, headless Chromium, fixture host: 42 pass, 0 fail. That run is the connection figure, choice controls, route review, connect contrast, workspace, and frontend-truth browser files. Desktop 1365 and mobile 390, light and dark, keyboard from the route select to Check Route, and forced-colors. No horizontal overflow. PNG text chunks are empty. Original card screenshots and hashes are in `docs/receipts/evidence/pierloom-rel02-integrated/`.

The `nginx-fixture` lane refuses to start off hosted CI (`RELEASE_FIXTURE_REQUIRES_ISOLATED_HOSTED_CI`). This Mac has no `getfattr`. On #437 that lane failed in the existing v216 install test with `getfattr` `ENOENT`; the same lane is green on the shared base and on #442. This integration does not change that test.

## Limits left visible

Read-only GET on 2026-12-14, no login and no writes:

- `http://127.0.0.1:3001/admin/login` and `http://127.0.0.1:8080/admin/login` return 200 `text/html` titled “Admin Login - Dev Tunnel Proxy”. That is still the API login document, not the Pierloom shell.
- Unauthenticated `GET /devproxy/api/reports/list` returns that same login document, so the catalog was not reached. The source still returns `REPORTS_TOO_MANY_ENTRIES` when a directory has more than 5000 names. That ceiling was not changed.
- `http://127.0.0.1:17888/health` is connection refused. The notifications bridge is down and was not started.

Docker names and `/devproxy/api` are unchanged.

## Runtime left as found

| Item | Value |
| --- | --- |
| Proxy | `0aa0b383ad8d318238fad7838923481de8cc8cc1bde5961478c9dae5e42b2717`, image `sha256:9b2ae98f11d8fee29d1f62e7eb08b0a3f2a43cae081b081fb48740154636f0b1`, running |
| API | `5e8c6f5e8de46aec12d0296b075ef693dc16a6c89f9607ce841d353fe469fba0`, image `sha256:f44b069ce4b5d00cb4f7dff81821a4a6953e3790420040abf300139b1d317c6c`, running |
| Rollback container | `3506d7fe0b819a2603e069b09cd8fe5483c9e514959f7c267e177dfe30942192`, exited, not deleted |

## Activation and rollback

Do not activate from this receipt. A later grant must name product SHA `47c36bd672ff62409e0740fb0afacd4db1b58fb5`.

Source rollback is `engineer/pierloom-permanent-identity-20261211` at `d6abb0b3be1f71cc1b50a13ce988489376cc8cb3`.

Runtime rollback stays the stopped container above. The inverse, not run, is: remove only a future candidate container, restore the name `dev-proxy` on `3506d7fe0b81`, reconnect it to `devproxy`, and start it. The current `dev-proxy` container `0aa0b383ad8d` stays in place until that separate grant.
