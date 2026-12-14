# REL-01-Q4 visual compliance

**Lifecycle:** RETURNED  
**Activation:** not performed. No bind switch, nginx reload, credential change, or merge.

Previous qualification of `9eefd3f3f4c601797e3e670ad8838731300e6fa0` does not transfer to this source.

## Source

| Item | Value |
| --- | --- |
| Product SHA | `3b50542729ec0e301f01ddf87b4954793c171b7f` |
| Parent documentation | `d6abb0b3be1f71cc1b50a13ce988489376cc8cb3` |
| Frozen product ancestor | `9eefd3f3f4c601797e3e670ad8838731300e6fa0` |
| Protected `main` | `590bcf2a980b434f533ddacac43a24a777a933e7` |
| Branch | `engineer/pierloom-rel01-visual-compliance-20261214` |
| Left untouched | `engineer/pierloom-permanent-identity-20261211`, REL-02 `#437` at `33cde58d09aa8eee0813948ba337cc3183c65fe8`, drafts `#418`–`#436` |

Served assets, still prefixed `v230`, with the frozen `common.css` bytes left in place:

- `status/common.v230-f96f79b66b28.css`
- `status/common.v230-52fe914776d6.js` (href updated to that CSS; behavior otherwise unchanged)

## Runtime observed, not changed

- `dev-proxy` `0aa0b383ad8d318238fad7838923481de8cc8cc1bde5961478c9dae5e42b2717`, image `sha256:9b2ae98f11d8fee29d1f62e7eb08b0a3f2a43cae081b081fb48740154636f0b1`, running.
- Rollback proxy `3506d7fe0b819a2603e069b09cd8fe5483c9e514959f7c267e177dfe30942192`, name `dev-proxy-rel01-rollback-3506d7fe0b81`, stopped.
- API `5e8c6f5e8de46aec12d0296b075ef693dc16a6c89f9607ce841d353fe469fba0`, image `sha256:f44b069ce4b5d00cb4f7dff81821a4a6953e3790420040abf300139b1d317c6c`, running.
- Mounted `status/status.html` does not match `9eefd3f` (`9453cd59225727e413a06a52aa26b189f1aa4198194274e40326b8cb37c43daa` versus `e2fd821b878c0598a174702106ddc64499bf1b179178bf0ce63b550c7f59e295`). It was not reverted.

## Evidence

Twenty original fixture screenshots, desktop 1365 and mobile 390, light and dark, for Applications, Health, Reports, the Routes dialog, and Notification Settings. PNG text chunks were empty. No horizontal overflow. Hosts in frame are the synthetic fixture (`alpha-web`, `beta-api`, `gamma-docs`, `example-tunnel.invalid`) plus the existing route-form placeholders. Hashes: `docs/receipts/evidence/pierloom-rel01-q4-visual/MANIFEST.json`.

## Tests

Node v25.9.0. These runs passed with zero failures on product SHA `3b50542729ec0e301f01ddf87b4954793c171b7f`:

- `tests/visuals/test_pierloom_choice_controls_browser.py` (3)
- `tests/visuals/test_pierloom_route_review_browser.py` (7)
- `tests/visuals/test_pierloom_connect_contrast_browser.py`, `test_v230_workspace_browser.py`, `test_v215_frontend_truth_browser.py` (28)
- design route, report, health, and conflict tests
- `v212` secure release API and runner, `v215` versioned assets, `v216` release lanes, `v221` consented model ask, `v222` consent UI, identity, truthful dashboard actions
- `v224-release-package`, `v231-workspace-package`, `v236-integrated-release-integrity` (47)

`node --check` passed on `status/common.v230-52fe914776d6.js`.

## Rollback

Source rollback is `engineer/pierloom-permanent-identity-20261211` at `d6abb0b3be1f71cc1b50a13ce988489376cc8cb3`. Runtime rollback remains stopped container `3506d7fe0b81`. Neither inverse was run.

## Limits

`/admin/login` is still the API document. Reports can return `REPORTS_TOO_MANY_ENTRIES`. The notifications bridge can be down. Docker names and `/devproxy/api` are unchanged. REL-03 is not included.
