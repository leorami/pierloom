# REL-02 Engineer completion

**Lifecycle:** RETURNED  
**Activation:** not performed. The running proxy was not replaced, nginx was not reloaded, and this branch was not merged.

## Source

| Item | Value |
| --- | --- |
| Base | `engineer/pierloom-permanent-identity-20261211` `d6abb0b3be1f71cc1b50a13ce988489376cc8cb3` |
| Accepted product base | `9eefd3f3f4c601797e3e670ad8838731300e6fa0` |
| REL-02 product SHA | `185e023eb38dbc8fffcbf46aa283ea9f71cfb27f` |
| Protected `main` | `590bcf2a980b434f533ddacac43a24a777a933e7` |
| Contributions kept | #415 and #417 are already byte-identical on `9eefd3f` for the route draft, check scope, and observation slot. They were not cherry-picked again |
| Left untouched | Designer and experience drafts #418–#436. Frozen branch `engineer/pierloom-permanent-identity-20261211` |

## Running generation, read only

| Item | Value |
| --- | --- |
| Proxy | `0aa0b383ad8d318238fad7838923481de8cc8cc1bde5961478c9dae5e42b2717`, image `sha256:9b2ae98f11d8fee29d1f62e7eb08b0a3f2a43cae081b081fb48740154636f0b1`, running |
| API | `5e8c6f5e8de46aec12d0296b075ef693dc16a6c89f9607ce841d353fe469fba0`, image `sha256:f44b069ce4b5d00cb4f7dff81821a4a6953e3790420040abf300139b1d317c6c`, running |
| Rollback container | `3506d7fe0b819a2603e069b09cd8fe5483c9e514959f7c267e177dfe30942192`, exited, not deleted |
| Snapshot | `~/Library/Application Support/devproxy-rc2-durable/rel01-9eefd3f3f4c601797e3e670ad8838731300e6fa0` |

`dashboard/public/index.html` and `status/common.v230-e33b10aaa0b4.css` and `status/common.v230-f96fc1830d7e.js` in that snapshot match `9eefd3f`.

`status/status.html` does not. Accepted SHA-256 `e2fd821b878c0598a174702106ddc64499bf1b179178bf0ce63b550c7f59e295`. Live SHA-256 `9453cd59225727e413a06a52aa26b189f1aa4198194274e40326b8cb37c43daa`. The live file removes the local-AI consent control, always requests the local model, and sends Diagnose through `window.runCalliopeHealth`. REL-02 does not copy that drift forward and does not revert the snapshot.

## What changed

The Check Route card shows one connection figure after a route is selected. Application identity, the configured path, the Pierloom proxy, and the destination come from saved `routes.json` metadata. Those facts are `configured` or `unknown`. `verified` requires `ok`, `summary.reachable`, `summary.mode === LOCAL_HTTP_HEAD_ONLY`, the same route, and no `healingPerformed`. A draft, a preset, or saved metadata cannot set it. The destination stays `configured` or `unknown` after a check, because the audit never contacts that address.

The route modal remains “Draft only” and “not a reachability check.” Install consent, the single `ai/audit` body, and the duplicate-pending guard are unchanged.

## Proof

Node v24.22.3, focused route, identity, audit, design, and lane suites: 38 pass, 0 fail.

The connection test opened real local HTTP servers. A 200 HEAD became `verified` with the destination still `configured`. A 503 HEAD became `observed`. A closed port became `unavailable`. The probe still targeted the fixed local audit transport, not an owner application and not a caller-supplied host.

Python 3.13.12 Playwright, headless Chromium, fixture host `devproxy-fixture.invalid`: 4 pass, 0 fail. Desktop 1365 and mobile 390, light and dark, keyboard from the route select to Check Route, and forced-colors. No horizontal overflow. Original card screenshots are local only, at `/private/tmp/pierloom-rel02-pixels/`.

| File | SHA-256 |
| --- | --- |
| connection-configured-desktop-dark.png | `58bebe8ba27260a7e253b4b27ecc77005ca60352e4ccaf4f7d529a0295bc8910` |
| connection-configured-desktop-light.png | `d6b9f8a6fd8fbe64e005225eb23ddd2f615e525971358362a640c1dd5f25b0ba` |
| connection-configured-mobile-dark.png | `cb00f05c00fe45993f94224e8e58ebb3421cda46c4e96ae6ba0c5758df117e48` |
| connection-configured-mobile-light.png | `f2b91659f537e5726bbed9417a8fa7ec69ec29be26781c609255ffdedd8fb746` |
| connection-verified-desktop-light.png | `dd2874bede0150c255f1baf55e5ab85fc9d851f8b96b390ca4a59e55cc8c3182` |
| connection-unavailable-mobile-dark.png | `1e644bd6756d95bc16a035420702f228c2b7753ee10a4ee63bacd3f7493c9e36` |
| connection-unknown-forced-desktop-light.png | `1a577fe8c2c55e748083433588184dc44a6cfd0234329435042b522c645d8ba8` |

## Rollback

Leave the running proxy in place. A later static switch is a separate grant. Its inverse is: remove only container `0aa0b383ad8d`, restore the name `dev-proxy` on `3506d7fe0b81`, reconnect it to `devproxy`, and start it. That inverse was not run.
