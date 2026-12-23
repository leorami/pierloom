# REL-02 activation return

**Lifecycle:** RETURNED / STOPPED  
**Activation:** the running proxy is already the qualified product. It was not recreated.  
**Independent acceptance:** not claimed by this run. The pixels and the running SHA are on this branch for a separate review. This branch was not merged.

## Source

| Item | Value |
| --- | --- |
| Product SHA | `47c36bd672ff62409e0740fb0afacd4db1b58fb5` |
| Prior documentation tip | `9147bda5d5a0de4e605f9fd8ef573c5a2fcd3267` |
| PR | https://github.com/leorami/pierloom/pull/446 |
| Protected `main` | `590bcf2a980b434f533ddacac43a24a777a933e7` (unchanged) |
| Left out | REL-03 draft #457 `5868ded5ed8eb13149d00773fbbee580c7720774`. The served dashboard has no `routeActionState` |

## Running proxy

Re-read immediately before this receipt. Identity still matched, so the container was left in place.

| Item | Value |
| --- | --- |
| Name | `dev-proxy` |
| Container | `b7b88d075f4b17eab561e29375b5349859d9fe608651019df13b31ec5d114497` |
| Image | `sha256:9b2ae98f11d8fee29d1f62e7eb08b0a3f2a43cae081b081fb48740154636f0b1` |
| Network | `devproxy` `172.18.0.3` |
| Ports | `127.0.0.1:8080`, `127.0.0.1:443` |
| Dashboard mount | `rel02-47c36bd672ff62409e0740fb0afacd4db1b58fb5/dashboard/public` |
| Status mount | `rel02-47c36bd672ff62409e0740fb0afacd4db1b58fb5/status` |

All 43 files under those two directories match `47c36bd`. Served hashes:

- `status/status.html` SHA-256 `902548ddc1feaaecee3b74a33f5aa548ff3a60306a4d4a66715dba0ed66f69e3`, git blob `d13a9d0ebeaeeaca914866a2025b32969ffd22e0`. It contains `aiLocalModelConsent`. It does not force `localModelRequested`.
- `dashboard/public/index.html` SHA-256 `ec6c6a5895419443a002240222af8f728df2c87faca773463dd6b94375119c95`. It contains `LOCAL_HTTP_HEAD_ONLY` and no `routeActionState`.

API `5e8c6f5e8de46aec12d0296b075ef693dc16a6c89f9607ce841d353fe469fba0`, image `sha256:f44b069ce4b5d00cb4f7dff81821a4a6953e3790420040abf300139b1d317c6c`, started `2026-12-14T09:07:58.641993679Z`. `dev-ngrok` stayed running. Certificates, nginx overlay, `sites-enabled`, and the artifacts mount were not changed. `http://127.0.0.1:8080/health.json` returned `{"status":"ok"}`. `https://127.0.0.1/admin/login` returned 200. `http://127.0.0.1:17888/health` is still connection refused.

## status.html disposition

Three copies stayed distinct. Neither unqualified file was copied into the REL-02 mount, and the REL-01 snapshot was not edited or deleted.

| Copy | SHA-256 | Disposition |
| --- | --- | --- |
| Served REL-02 file | `902548ddc1feaaecee3b74a33f5aa548ff3a60306a4d4a66715dba0ed66f69e3` | Qualified product blob `d13a9d0ebeaeeaca914866a2025b32969ffd22e0` |
| REL-01 live mount and `status.html.live-drift` | `9453cd59225727e413a06a52aa26b189f1aa4198194274e40326b8cb37c43daa` | Uncommitted snapshot. Git blob `3c0e69995525c6c789f7fc34bf5b54afaae868ba` is not in git. It forces `localModelRequested` and has no consent checkbox |
| Dirty owner checkout | `d69fbbd83d7215c4e447f94e6ffbe217f41252779b789ea7da330d8e3b48d196` | Not used |

## Rollback left stopped

| Container | Name | State |
| --- | --- | --- |
| `0aa0b383ad8d318238fad7838923481de8cc8cc1bde5961478c9dae5e42b2717` | `dev-proxy-rel01-hold-0aa0b383ad8d` | exited; still mounts the REL-01 snapshot, including the drifted status file |
| `3506d7fe0b819a2603e069b09cd8fe5483c9e514959f7c267e177dfe30942192` | `dev-proxy-rel01-rollback-3506d7fe0b81` | exited; status and dashboard binds are the dirty owner checkout |

If this activation is rejected, remove only `b7b88d075f4b`, connect the hold container to `devproxy` at `172.18.0.3` with alias `proxy`, rename it to `dev-proxy`, and start it. Do not start `3506d7fe`.

## Gates

Node v25.9.0, the same 26-file assignment set, on a clean checkout of this branch: 180 pass, 0 fail. That includes the real local HEAD outcomes 200, 503, and closed port. A first run in parallel with Playwright reported `source binding dirty` because the browser test rewrote fixture PNGs in the worktree. Those PNGs were restored to the committed bytes, and the clean rerun passed. That failure was the dirty tree, not the product.

Playwright, headless Chromium, the connection, choice, route-review, contrast, workspace, and frontend-truth files: 42 pass, 0 fail. `nginx-fixture` was not started on this Mac.

## Fixture cards

The seven committed originals in `docs/receipts/evidence/pierloom-rel02-integrated/` were restored and left in place. An isolated rerun of the connection browser file matched five of them and differed on two. Those two reruns are separate files. They do not replace the committed originals.

| File | Committed SHA-256 | This acceptance rerun |
| --- | --- | --- |
| `connection-verified-desktop-light.png` | `dd2874bede0150c255f1baf55e5ab85fc9d851f8b96b390ca4a59e55cc8c3182` (69224 bytes) | `10482b37db714c42ac374d2f35c4a517399e85f588ed41411adb708e78eb495e` (69261 bytes) |
| `connection-unavailable-mobile-dark.png` | `53d608b2dfd579898601198594b0034778bd3bca09650603a2ac49d84cb111f8` (68862 bytes) | `2e6e817188d4859a7b4a738f9c4225cabc95de5ec4f23d44ab9a79fff3bad2b5` (71888 bytes) |

The earlier local evidence copy of the verified card is the same `10482b37…` hash. A parallel full-suite pass also wrote a different dark desktop hash, `00175cca4418b26dded05d8c344f9ecf469895b621d285b5219c36a8abdf5bcd`. The isolated rerun matched the committed dark desktop file, so that parallel hash was not kept.

## Running shell

Checked with headless Playwright against `http://127.0.0.1:8080`. No route was installed.

- Login title: `Admin Login - Dev Tunnel Proxy`.
- Dashboard title: `Pierloom | Routes`. Applications title: `Pierloom | Applications`.
- Authenticated fetches of the mounted status and dashboard files returned 200 and the served hashes above.
- The local-AI consent checkbox is present, enabled, and unchecked.
- `routeActionState` is absent.
- A read-only Check Route on the first saved route showed Connection `Observed`, application `Configured`, route `Observed`, proxy `Observed`, and destination `Configured`. The notice said the local proxy did not return a successful response and that no repair was attempted. The observation was `attention`.
- The route dialog footer stays inside the dialog at 1365×900 and 390×844. Install is disabled and unchecked. Create stays disabled. There is no horizontal overflow at either width.
- A same-origin logout returned 200 and removed the `admin_session` cookie. A Playwright API-client logout earlier in the same check returned 403 and was not treated as success. After the same-origin logout, unauthenticated `curl` returned 302 to `/admin/login` for `/dashboard/`, `/status/status.html`, `/reports/`, `/health/`, and `/devproxy/api/reports/list`.

Login originals, which show the public login page, are in `docs/receipts/evidence/pierloom-rel02-acceptance-live/`.

| File | Pixels | SHA-256 |
| --- | --- | --- |
| `login-desktop.png` | 1365×900 | `8b533b669a99b23d7bb11d73112e3162b525d2360a61637c5235853c8a3d2650` |
| `login-mobile.png` | 390×844 | `b1cc829cd469924906f48427984f0f8e8f5b7346cfff94301069906d3b9bdc82` |

Signed-in shell originals show the live route inventory. This repository is public, so those PNG files stay on this Mac at `~/Library/Application Support/devproxy-rc2-durable/rel02-47c36bd672ff62409e0740fb0afacd4db1b58fb5-evidence/acceptance-20261215/` and are not in git.

| File | Pixels | SHA-256 |
| --- | --- | --- |
| `routes-desktop.png` | 1365×900 | `2639db3ea9e27a78e5857af326362898479d2a7b33e5c78de0449e1f738ddb8b` |
| `connection-desktop.png` | 1365×900 | `4d1593283a4113364a0e83105db5dbae90e40233e23be3605b8fc710e17f879f` |
| `route-dialog-desktop.png` | 1365×900 | `ba9c3047d4df5bdc25552c5419e9934f5200a31e7bb5244a7beebdf262b66256` |
| `applications-desktop.png` | 1365×900 | `e134ad993b33d979d27b38ca7bd7c1c0027be1c1d7d0f2eda410f22fa9487316` |
| `routes-mobile.png` | 390×844 | `56c27d6c0c2283bf4faadc0c48445865e9409cd5afb5939dabab676b9fd7f468` |
| `route-dialog-mobile.png` | 390×844 | `bde916cf54e124e95843aaf79a5047067036dd62b39e99dd012c04289f2bf07c` |
| `applications-mobile.png` | 390×844 | `30990adeef9dcd22f0545e5875d27db70420622773594ec95510beaafadf806f` |
