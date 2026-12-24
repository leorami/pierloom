# Pierloom canonical notification activation — Engineer-I receipt

Engineer-I activation of `docs/handoffs/PIERLOOM_NOTIFICATION_CANONICAL_ACTIVATION.md`. This is authorized canonical-runtime evidence for CTO-I review. It is not a merge, production deployment, public release, or owner acceptance.

## Lifecycle

No coordination issue or pull request exists for this assignment. GitHub records therefore have no STARTED, RETURNED, or STOPPED comment for this cycle. This receipt is the terminal Engineer-I return. The observed lifecycle is RETURNED and STOPPED for CTO-I review. Owner UAT stays held.

Open designer and experience pull requests, including #477, were left unchanged. Protected `main` remained `bbafc01892c44fc507fbe5703a5b1ba9ecda8762`. The assignment began at pinned `cto/pierloom-notifications-canonical-activation-20261224@82d17e2605e1a52e38d9f0b7b0129b3bb6f93253`, whose parent is that product revision. CTO code commit remains `2589c311c645ba1d2fd3e2e8e1d880f277ff4c0d`.

The owner checkout `/Users/leorami/Development/pierloom` stayed dirty `master@aab3fbc2965e4ff4ef6a286bafa28185aa32ec13` with 16 porcelain entries. Work ran in isolated clone `/private/tmp/pierloom-notifications-canonical-activation-20261224`.

## Source identity

| Item | Value |
| --- | --- |
| Repository | `leorami/pierloom` (id `1049333078`) |
| Branch | `cto/pierloom-notifications-canonical-activation-20261224` |
| Assignment pin | `82d17e2605e1a52e38d9f0b7b0129b3bb6f93253` |
| Activated product revision | `bbafc01892c44fc507fbe5703a5b1ba9ecda8762` |
| Activated product tree | `1ae4f680dba692a3252dd71539819152b96a096b` |
| This receipt | the later commit that adds only this file |
| Candidate sidecar SHA-256 | `3ba5aca604e34fd22e6e503dfa5b156e95568bdbf0b40944875c1011492ad700` |
| Candidate `status/status.html` SHA-256 | `b44ab31b351694fd47c51ad491816e47722f66fc2c80effc2222dbc3dd1119f9` |
| Candidate immutable JS SHA-256 | `e1ab00e828e18aafca5e8fd15585496383cd20395217cbae73687eef5fc8b845` |
| Managed package digest | `c0170372041a2216dadafebaf6d83a8cc482f59314d264c002625e82d324373a` |
| Local Node | `v24.22.3` |
| Host | `Gandalf.local` as `leorami` |

The staged package matched 64 API-source and reference files and 45 static destinations. Both renderer generations remained available. Live-only hashed `common.v230-*` assets were retained for open tabs.

## Canonical runtime

Authorized app: `http://127.0.0.1:8080/status`.

| Flag | Observation |
| --- | --- |
| `SOURCE_CURRENT` | true. Loaded sidecar, served HTML, and served immutable JS match the activated product revision. |
| `SINGLE_RUNTIME` | true. One `dev-proxy` on loopback 8080/443 and one `dev-proxy-config-api`. |
| `NO_SHADOW_APPS` | true. This assignment started no second product UI or sidecar. |
| `REAL_APP_VERIFIED` | partial. The signed-in Applications journey ran on the activated app. Live save, reload persistence, and restoration stayed held because no approved dedicated reversible test rule exists. |
| `OWNER_WORK_PRESERVED` | true. Owner checkout, routes, credentials, notification store, tunnel, and historic rollback assets were not modified. |

Pre-activation identities, observed immediately before the successful switch:

| Item | Preimage |
| --- | --- |
| Sidecar `notificationsAPI.js` | `3f36efbd96aeccb208188c470ebe6a263b91dde85c41eeada440bcb9a87d559b` |
| Served HTML SHA-256 | `c79b252f694d46d0899bf823399e101a0a504d00cbbcd95684bb4dfab1617119` |
| Served notification JS | `notification-rules.v233-0f0d27eb8f55.js` SHA-256 `0f0d27eb8f556239f7dda30c12b0bdb09395bd3f8beabbd6e812c45015ff35ac` |
| Proxy container | `8392dc9e1ab68957830cd78e1afa42c6bd5867677bba9f2b2bca3031ecbd5517` |
| API container | `40f0bd3e63f0b04d67902436066506f002cc91012b870272befdac2c8b2ade8f` |
| Store SHA-256 | `f8071002b6fa9892424bc282990679800e799b2bdf001b1d0ad49512f35c078c` |

A first switch loaded the candidate, then the operator inverse restored those exact container IDs, mounts, hashes, health, and authorization because a redirect-following health check misread `/status` `302` as `200`. The restored containers were restarted by that inverse. The second switch used no-follow status codes and left the candidate loaded.

Post-activation identities:

| Item | Live after activation |
| --- | --- |
| Sidecar `notificationsAPI.js` | `3ba5aca604e34fd22e6e503dfa5b156e95568bdbf0b40944875c1011492ad700` |
| Served HTML SHA-256 | `b44ab31b351694fd47c51ad491816e47722f66fc2c80effc2222dbc3dd1119f9` |
| Served notification JS | `notification-rules.v234-e1ab00e828e1.js` SHA-256 `e1ab00e828e18aafca5e8fd15585496383cd20395217cbae73687eef5fc8b845` |
| Retained prior JS | `notification-rules.v233-0f0d27eb8f55.js` SHA-256 `0f0d27eb8f556239f7dda30c12b0bdb09395bd3f8beabbd6e812c45015ff35ac` |
| Proxy container | `82e105a00254cdeb3409aca02b51538da5f04adff1e270fabce568feb80b58ab` started `2026-12-24T21:16:35.513900304Z` |
| API container | `e66a3d1be0d7c6142e25f92a40eb07809e193965b907093f7943028a5a4334be` started `2026-12-24T21:16:24.066468632Z` |
| Immediate API inverse | hold of `40f0bd3e63f0b04d67902436066506f002cc91012b870272befdac2c8b2ade8f` |
| Immediate proxy inverse | hold of `8392dc9e1ab68957830cd78e1afa42c6bd5867677bba9f2b2bca3031ecbd5517` |
| Store SHA-256 | `f8071002b6fa9892424bc282990679800e799b2bdf001b1d0ad49512f35c078c` |

API hardening remained user `504:20`, read-only root, cap-drop ALL, and `no-new-privileges`. Ports stayed loopback. The existing ngrok container stayed running. Historic holds were not reused.

Anonymous `/status` and `/devproxy/api/notifications` returned 302 to `/admin/login`. Anonymous sidecar GET returned 401. Sidecar health returned 200 `{"ok":true}`. Public `/health.json` returned 200. Untrusted Origin login returned 403. Route codes stayed `/` 200, `/admin/login` 200, `/dashboard/` 302, `/status` 302, `/trajectory/` 200, `/encast/` 200, `/wizardmaker/` 200, `/calliope/` 401, `/airluum` 200.

## Signed-in journey

Signed-in `/status` served HTML SHA-256 `b44ab31b351694fd47c51ad491816e47722f66fc2c80effc2222dbc3dd1119f9` and referenced `/status/notification-rules.v234-e1ab00e828e1.js`. The served script hash matched the candidate and reads `x-pierloom-store-revision`.

Signed-in GET `/devproxy/api/notifications` through the proxy negotiated gzip, returned a weak ETag, and included exact `X-Pierloom-Store-Revision` with store state `present`. Opening a route bell sent no POST. The empty-route dialog phase was `observed`, Add notification was enabled, and reload plus reopen stayed at 0 POSTs. A populated `/airluum/` dialog also opened with 0 POSTs and showed the existing enabled rule.

Live store writes: none. No approved dedicated reversible test rule exists. The remaining live rules are enabled production delivery rules. The live save, reviewed `If-Match` POST, reload persistence, and restoration checks are therefore held. Isolated fixtures covered those mutations.

## QA-I

Hosted CI on product revision `bbafc01892c44fc507fbe5703a5b1ba9ecda8762` from [PR #492](https://github.com/leorami/pierloom/pull/492) passed, including nginx-fixture job `159693108899` and browser job `159693108911`.

Local Node `v24.22.3` targeted checks on the same product source:

```text
node --test --test-timeout=180000 \
  tests/security/notifications-api-isolation.test.mjs \
  tests/security/admin-session-foundation.test.mjs \
  tests/security/notification-store-read.test.mjs \
  tests/security/notification-rule-review.test.cjs \
  tests/security/v190-private-api-regex-auth-precedence.test.cjs \
  tests/security/v231-workspace-package.test.cjs \
  tests/security/notification-bridge-authorization.test.mjs \
  tests/security/v216-release-lanes.test.cjs
```

107 pass, 0 fail, 0 skip, exit 0.

`PYTHONPATH=. /Applications/Xcode.app/Contents/Developer/usr/bin/python3 -m unittest tests.visuals.test_pierloom_notification_rules_browser`: 16 tests, OK, exit 0.

Those isolated checks cover anonymous 401, Origin denial, gzip revision preservation, stale 412 with required re-read and new review, malformed or contradictory revision, and uncertain save with no automatic retry. Fault injection stayed on disposable fixtures.

## Designer-I and Experience-I

The same running revision was inspected in a disposable Chromium context. Desktop 1365×900, phone 390×844, and compact 320×720 were checked in dark and light themes. Add notification, Close, Disable, Edit, Test, and Recycle stayed reachable. No page overflow or modal horizontal clip was measured. Compact Add wrapped onto two lines and remained usable.

Keyboard: Escape closed the dialog. Opening still does not move focus into the dialog; Tab from the open dialog reached a background Demote control. That initial-focus gap is baseline. Review confirm was not exercised on a live production rule.

Disabled Add was not visible on the live verified read. Isolated fixture frames from the prior qualification remain the disabled-Add evidence.

## Canonical pixels

Owner-private canonical frames stayed local. Origin `list_namespaces` returned an empty list, so no approved private transport delivered the original bytes. Record `BLOCKED_VISIBLE_PIXEL_TRANSPORT`. Visual acceptance stays held.

| Frame | SHA-256 | Classification |
| --- | --- | --- |
| canonical-desktop-dialog.png | `c78e6aaff0edec7bb25138c89fd8ab627ba2c0f59a357a12ad8af968a679947c` | owner-private-local-only |
| canonical-desktop-dark-populated.png | `bfcff6a9f0931854a659053ab1b225a364c7c81cfc18f433f0213fc1a9089413` | owner-private-local-only |
| canonical-desktop-light-populated.png | `7b7ccc32f256527992eb0fde43edb5a9b7c0ef9023b215b6a61ff3bb62cb8954` | owner-private-local-only |
| canonical-mobile-populated.png | `db532bf45bd055bac6be9b6d024ffc22d847132ed44d5204ff12548bfda39b23` | owner-private-local-only |
| canonical-mobile-light-populated.png | `3828c09cbfd9f2cb8d54e0f98635768145b8c517067e518ac41cb4fb0966f00e` | owner-private-local-only |
| canonical-compact-populated.png | `0e940811953171aa4b3961529571d6fb9e52873e9a6bc93db577de2641b5bc6a` | owner-private-local-only |
| canonical-compact-light-populated.png | `9f45f784603d8d154db1fbdf0fc6173fd8940397c9c46fc2276089f79eebb38e` | owner-private-local-only |

## Remaining blocks

1. **Live save and restoration held.** No approved dedicated reversible test rule is present. Production delivery rules were not edited.
2. **`BLOCKED_VISIBLE_PIXEL_TRANSPORT`.** Owner-private canonical originals cannot be conveyed on a permitted transport.
3. **Owner UAT held** pending CTO-I review.

## Mutations and preservation

Canonical containers were replaced in place with the same identities, ports, network, mounts except the candidate snapshot binds, and hardening. Immediate inverse holds of the preimage containers remain stopped and available. Live notification store writes: none. Live POSTs from the Applications journey: 0. Owner `.env` secrets were used only to establish the authorized session and were not printed. No merge, deploy, credential change, or owner UAT request follows from this receipt.

Stop for CTO-I review.
