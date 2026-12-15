# REL-03 Intelligent Connections

**Lifecycle:** RETURNED / STOPPED
**Qualified product SHA:** `6e388e2760886bff6e0be607dfe99c4b798673fc`
**Pull request:** https://github.com/leorami/pierloom/pull/467
**Protected main:** `590bcf2a980b434f533ddacac43a24a777a933e7` (unchanged, not deployed)
**Parent regression candidate:** `8131dc05c7cd393aa9749511e0066c05c802a332`
**Application candidate:** `b569a4865419e535b6a584f6d5d00a79f55bcda8`
**Not included:** designer and experience pull requests #449 through #466

The product documents in this SHA match `b569a4865419e535b6a584f6d5d00a79f55bcda8`. The only later edits are the native connection-experience gate: explicit `--test-reporter=tap`, `# tests 68`, `# fail 0`, and a temporary failing child that must exit non-zero.

## REL-02 acceptance, preserved until this activation

Independent read before the switch, against the running proxy and `docs/receipts/PIERLOOM_REL02_INTEGRATED_CANDIDATE.md` on `555ce0f956fda0e818ea66867f68c03130908af9`. That branch was not edited.

| Item | Observed |
| --- | --- |
| Running proxy | `b7b88d075f4b17eab561e29375b5349859d9fe608651019df13b31ec5d114497`, image `sha256:9b2ae98f11d8fee29d1f62e7eb08b0a3f2a43cae081b081fb48740154636f0b1` |
| Served snapshot | `rel02-47c36bd672ff62409e0740fb0afacd4db1b58fb5`, 43 files, 0 mismatches against git `47c36bd672ff62409e0740fb0afacd4db1b58fb5` |
| API | `5e8c6f5e8de46aec12d0296b075ef693dc16a6c89f9607ce841d353fe469fba0`, image `sha256:f44b069ce4b5d00cb4f7dff81821a4a6953e3790420040abf300139b1d317c6c`, started `2026-12-14T09:07:58.641993679Z` |
| Older stopped rollback | `3506d7fe0b819a2603e069b09cd8fe5483c9e514959f7c267e177dfe30942192` |
| REL-01 hold | `0aa0b383ad8d318238fad7838923481de8cc8cc1bde5961478c9dae5e42b2717`, exited |
| Sampled original pixels | login desktop, login mobile, routes desktop, connection desktop, route dialog desktop, and the verified connection card matched the REL-02 activation receipt hashes |
| Unauthenticated routes | `/dashboard/` and `/status/status.html` returned 302 to the admin login |

## Reporter correction

`8131dc05` failed hosted `pure-node (24.x, 0)` because Node 24's default spec reporter printed `ℹ tests 68` / `ℹ fail 0` while the gate required TAP `# fail 0`. The eight design suites had passed. `6e388e27` selects `--test-reporter=tap` and requires both the 68 count and zero failures. A second test writes a temporary failing file outside the repository and requires a non-zero status plus a TAP fail count. The eight files in `tests/design/` and `tests/release-lanes.json` membership were not changed.

Local Node v25.9.0: `node --test tests/security/pierloom-connection-experience.test.cjs` — 2 pass, 0 fail.

## Hosted gates on `6e388e27`

Run https://github.com/leorami/pierloom/actions/runs/49495065454 and the companion contract run `49495065485`. All completed checks passed:

- pure-node 22.x shards 0–3 and 24.x shards 0–3, including the shard that previously failed
- browser, nginx-fixture, lane-manifest, blocked-capability-record, libsignal-native, installer-macos
- full-current-contract, runner-contract, calliope 22.x and 24.x

Local Python 3.13 Playwright, headless Chromium, on the same SHA:

`python -m unittest tests.visuals.test_pierloom_choice_controls_browser tests.visuals.test_pierloom_connect_contrast_browser tests.visuals.test_pierloom_route_review_browser`

11 tests, 0 failures, 267.657s. The contrast module covers 1365×900, 390×844, 320×640, 320×480, forced colors, and 200% text.

## Owner-equivalent journey

Intercepted dashboard harness on this SHA. A local `package.json` for `studio` suggested `/studio/` and port 5173. The address preview showed `http://studio-web:5173` before the draft changed. Review returned that path and address and did not install. The install control stayed disabled until it was checked. One explicit install click on desktop light posted `install: true` once. Checking consent on the other viewports did not post an installation. Opening focus was `routeProjectTitle`. Header and footer stayed inside the dialog and the viewport, with no horizontal overflow, at every size below.

| Viewport | Discovery | Manifest | Address preview | Reviewed evidence | Authorization |
| --- | --- | --- | --- | --- | --- |
| desktop-light | project focus `routeProjectTitle` | studio /studio/ | http://studio-web:5173 | /studio/ / http://studio-web:5173 | consent held, footer inside dialog |
| mobile-light | project focus `routeProjectTitle` | studio /studio/ | http://studio-web:5173 | /studio/ / http://studio-web:5173 | consent held, footer inside dialog |
| compact-light | project focus `routeProjectTitle` | studio /studio/ | http://studio-web:5173 | /studio/ / http://studio-web:5173 | consent held, footer inside dialog |
| short-light | project focus `routeProjectTitle` | studio /studio/ | http://studio-web:5173 | /studio/ / http://studio-web:5173 | consent held, footer inside dialog |
| enlarged-light | project focus `routeProjectTitle` | studio /studio/ | http://studio-web:5173 | /studio/ / http://studio-web:5173 | consent held, footer inside dialog |
| forced-light | project focus `routeProjectTitle` | studio /studio/ | http://studio-web:5173 | /studio/ / http://studio-web:5173 | consent held, footer inside dialog |

Original pixels are in `docs/receipts/evidence/pierloom-rel03/`. Independent re-read matched all 25 SHA-256 values.

| File | Pixels | SHA-256 |
| --- | --- | --- |
| `desktop-light-project.png` | 1365×900 | `a45e16280eef86afa6927b1d03fb11c0a7457c46016b7dbe031e63bb050a28d7` |
| `desktop-light-address.png` | 1365×900 | `286b0f673efa522619d26ba158660d53bef8f0fee4668934890efe952db0948c` |
| `desktop-light-reviewed.png` | 1365×900 | `07a86bb3e030ada09b9550d0d1bf3ed990910fa3bee2bd9d6d62e11a8484b0f1` |
| `desktop-light-authorized.png` | 1365×900 | `29997aeb8524202746dc1b2bc0611746e9d4a1c88cca028e98bffdce116ad37a` |
| `desktop-light-installed.png` | 1365×900 | `67e9932567e4ac82aaa0600e3a78cde7fbc8ccc6bd7cbdf68bf43f3f94d298b4` |
| `mobile-light-project.png` | 390×844 | `67196b92690dc810b6504e21b5ab0f1fc04ed518372461c4615e41a070eafae3` |
| `mobile-light-address.png` | 390×844 | `99788b0ac169a3e2879c6a8aac40820cb7cce291faa84e26e8db6d79c19b5d31` |
| `mobile-light-reviewed.png` | 390×844 | `789924c69f85d28f043959523c2a44372290d9ee5bf5d10ff123946f053bc04b` |
| `mobile-light-authorized.png` | 390×844 | `566d72204109e6f1b7ffc0ce3c9de1ba1fd145b724bc07470da253d6f412531e` |
| `compact-light-project.png` | 320×640 | `85e7a48cbff8196cdc40e443f141b95fff1e57bfa32e59538d0d444701b2a100` |
| `compact-light-address.png` | 320×640 | `01066a21b4c329205a18a3ffb4aae6b32dbc27b6433dc8c4e4e346468a5e83db` |
| `compact-light-reviewed.png` | 320×640 | `5a5568066b6634cb31c88ee7f7bdaea48e01452fd9a97f71aaef9109f8750757` |
| `compact-light-authorized.png` | 320×640 | `16822f3b0b2869861488131e625666c30c93decf21305cad147ace2b4ce4e66f` |
| `short-light-project.png` | 320×480 | `7b9ec2a3c1a084b570ae289efc6351091e03f02002b7897494767e95c3a3dec5` |
| `short-light-address.png` | 320×480 | `bb36b36807c862b348c47b5666cf8c8632083ff2694200d641129d9f59e34e64` |
| `short-light-reviewed.png` | 320×480 | `2fc55515522e01c9e1341f3244d1ab8a947955c8174304bd2ed142ed01c8febe` |
| `short-light-authorized.png` | 320×480 | `17b41ee4715dc32325053cb3f24bfb26ed97dc4cd7ab0b6264030a8f21070dc0` |
| `enlarged-light-project.png` | 390×844 | `e9f78710a821af0d7ae1ad4778d56b076c42aae17536cdca6e697d516f3974ec` |
| `enlarged-light-address.png` | 390×844 | `50cc02d3efb66c28290bc2c88d9a07839118a0867e0984c714743af81164fb00` |
| `enlarged-light-reviewed.png` | 390×844 | `9b62a3e6ff9da0781bc02a573b34c9c54b49970f17edf9e94cf3381f27cade53` |
| `enlarged-light-authorized.png` | 390×844 | `f5cb9ccfe4e471d269a5c0240385bde999dacdb301d88d2b0e86a51cfab70166` |
| `forced-light-project.png` | 1365×900 | `50ee5ac67cca8a6de64ffbe8fc46974ffd52d4c8dd10af5b4ed229211024dcd0` |
| `forced-light-address.png` | 1365×900 | `a3df8060062e38a57180274936bb0e96fd4db4d7f92167ee5cc46a5b687aa668` |
| `forced-light-reviewed.png` | 1365×900 | `2c3bcd216322ca9545503485b59d8ee2d9090f8fbe1d5b28ff0cc612f7ac0238` |
| `forced-light-authorized.png` | 1365×900 | `4548789b7b957b99964a640a0bcca8552dcaa55f757787518a28104a0442a28c` |

## Activation

The API container, nginx overlay, certificates, `sites-enabled`, and the writable artifacts mount were kept. The previous proxy was stopped and renamed, not deleted.

| Item | Value |
| --- | --- |
| Proxy | `b13e9689fb4184ba07b8e65af196167c32c9cdc5a9e7fb416cd3de7df2862d2f`, name `dev-proxy`, running |
| Image | `sha256:9b2ae98f11d8fee29d1f62e7eb08b0a3f2a43cae081b081fb48740154636f0b1` |
| Network | `devproxy`, `172.18.0.3`, alias `proxy` |
| Ports | `127.0.0.1:443`, `127.0.0.1:8080` |
| Dashboard and status | `rel03-6e388e2760886bff6e0be607dfe99c4b798673fc`, read-only |
| Served `dashboard/public/index.html` | SHA-256 `4f1a003484a5cf3b4d96246e08b1fcadafdbed12707fd5ef52f216f39e6018ff`, same bytes inside the container. Contains `routeActionState` and `routeProjectTitle`. |
| Served `status/status.html` | SHA-256 `902548ddc1feaaecee3b74a33f5aa548ff3a60306a4d4a66715dba0ed66f69e3`, git blob `d13a9d0ebeaeeaca914866a2025b32969ffd22e0`. Keeps `aiLocalModelConsent`. |
| API | still `5e8c6f5e8de4`, same image, same start time |
| Qualified rollback | `b7b88d075f4b17eab561e29375b5349859d9fe608651019df13b31ec5d114497`, exited, name `dev-proxy-rel02-hold-b7b88d075f4b`, REL-02 mounts retained |
| Older rollback | `3506d7fe0b81`, exited, not started |
| REL-01 hold | `0aa0b383ad8d`, exited, not started |

Unauthenticated `GET /dashboard/` and `GET /status/status.html` return 302 to the admin login. `GET /admin/login` on port 8080 and the API on port 3001 return 200.

## Restoration

If this activation is rejected, remove only `b13e9689fb41`, rename `dev-proxy-rel02-hold-b7b88d075f4b` to `dev-proxy`, connect it to `devproxy` at `172.18.0.3` with alias `proxy`, and start it. That restores REL-02 `47c36bd672ff62409e0740fb0afacd4db1b58fb5`. Do not start `3506d7fe0b81` or `0aa0b383ad8d` from this receipt.

## CTO-I re-read

After the switch, a separate read confirmed protected `main` is still `590bcf2a980b434f533ddacac43a24a777a933e7`, the running proxy is `b13e9689fb41` on `172.18.0.3` with the image above, the API start time is unchanged, both stopped rollback containers are still exited, and all 25 original PNG hashes match `report.json`.
