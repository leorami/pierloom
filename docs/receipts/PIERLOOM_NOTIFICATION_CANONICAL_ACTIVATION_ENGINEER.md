# Pierloom canonical notification activation — Engineer-I receipt

Engineer-I continuation of `docs/handoffs/PIERLOOM_NOTIFICATION_CANONICAL_ACTIVATION.md`. This is authorized canonical-runtime evidence for CTO-I review. It is not a merge, production deployment, public release, or owner acceptance.

The current public copy omits owner-host paths, operational identifiers, store contents, and original pixels. Qualification findings and remaining holds are preserved.

## Lifecycle

No coordination issue or pull request exists for this assignment. GitHub records therefore have no STARTED, RETURNED, or STOPPED comment for this cycle. This receipt is the terminal Engineer-I return. The observed lifecycle is RETURNED and STOPPED for CTO-I review. Owner UAT stays held.

Open designer and experience pull requests, including #477, were left unchanged. Protected `main` remained `bbafc01892c44fc507fbe5703a5b1ba9ecda8762`. This continuation began at pinned `cto/pierloom-notifications-canonical-activation-20261224@26fbe3ae87b2527a1587c66897a597c119653db1`. CTO code commit remains `2589c311c645ba1d2fd3e2e8e1d880f277ff4c0d`.

The owner checkout and its pre-existing uncommitted work were preserved. Work ran in an isolated checkout. The already running product revision was reused. This cycle did not restage, reswitch, or start a second runtime.

## Source identity

| Item | Value |
| --- | --- |
| Repository | `leorami/pierloom` (id `1049333078`) |
| Branch | `cto/pierloom-notifications-canonical-activation-20261224` |
| Assignment pin | `26fbe3ae87b2527a1587c66897a597c119653db1` |
| Activated product revision | `bbafc01892c44fc507fbe5703a5b1ba9ecda8762` |
| Activated product tree | `1ae4f680dba692a3252dd71539819152b96a096b` |
| This receipt | the later commit that adds only this file |
| Candidate sidecar SHA-256 | `3ba5aca604e34fd22e6e503dfa5b156e95568bdbf0b40944875c1011492ad700` |
| Candidate `status/status.html` SHA-256 | `b44ab31b351694fd47c51ad491816e47722f66fc2c80effc2222dbc3dd1119f9` |
| Candidate immutable JS SHA-256 | `e1ab00e828e18aafca5e8fd15585496383cd20395217cbae73687eef5fc8b845` |
| Managed package digest | `c0170372041a2216dadafebaf6d83a8cc482f59314d264c002625e82d324373a` |
| Local Node | `v24.22.3` |

The previously staged package matched 64 API-source and reference files and 45 static destinations. Both renderer generations remained available.

## Canonical runtime

Authorized app: `http://127.0.0.1:8080/status`.

| Flag | Observation |
| --- | --- |
| `SOURCE_CURRENT` | true. Loaded sidecar, served HTML, and served immutable JS still match the activated product revision. |
| `SINGLE_RUNTIME` | true. One `dev-proxy` on loopback 8080/443 and one `dev-proxy-config-api`. |
| `NO_SHADOW_APPS` | true. This continuation started no second product UI or sidecar. |
| `REAL_APP_VERIFIED` | partial. The signed-in Applications journey ran again on the reused revision. Live save, reload persistence, and restoration stayed held because no approved inert reversible test rule is present. |
| `OWNER_WORK_PRESERVED` | true. Owner checkout, routes, credentials, notification store, tunnel, and historic rollback assets were not modified. |

This continuation verified the running revision in place. Immediate inverse holds from the earlier activation remain stopped and available on the owner host. Store bytes matched the earlier preimage and post-activation digest.

Reused live identities:

| Item | Live now |
| --- | --- |
| Sidecar `notificationsAPI.js` | `3ba5aca604e34fd22e6e503dfa5b156e95568bdbf0b40944875c1011492ad700` |
| Served HTML SHA-256 | `b44ab31b351694fd47c51ad491816e47722f66fc2c80effc2222dbc3dd1119f9` |
| Served notification JS | `notification-rules.v234-e1ab00e828e1.js` SHA-256 `e1ab00e828e18aafca5e8fd15585496383cd20395217cbae73687eef5fc8b845` |
| Retained prior JS | `notification-rules.v233-0f0d27eb8f55.js` SHA-256 `0f0d27eb8f556239f7dda30c12b0bdb09395bd3f8beabbd6e812c45015ff35ac` |
| Proxy container | Verified on owner host. |
| API container | Verified on owner host. |
| Immediate API inverse | Verified on owner host. |
| Immediate proxy inverse | Verified on owner host. |
| Store bytes | Digest matched the earlier activation on the owner host. |

API hardening remained user `504:20`, read-only root, cap-drop ALL, and `no-new-privileges`. Ports stayed loopback. The existing ngrok container stayed running. Historic holds were not reused.

Anonymous `/status` and `/devproxy/api/notifications` returned 302 to `/admin/login`. Anonymous sidecar GET returned 401. Sidecar health returned 200 `{"ok":true}`. Public `/health.json` returned 200. Untrusted Origin login returned 403.

## Signed-in journey

Signed-in `/status` referenced `/status/notification-rules.v234-e1ab00e828e1.js`. The served script hash matched the candidate and reads `x-pierloom-store-revision`.

Signed-in GET `/devproxy/api/notifications` through the proxy negotiated gzip, returned a weak ETag, and included exact `X-Pierloom-Store-Revision` with store state `present`. Opening a populated route bell sent no POST. The dialog phase was `observed`, Add notification was enabled, and reload plus reopen stayed at 0 POSTs.

Live store writes: none. A private inventory found five enabled production delivery rules and zero disabled rules. No approved inert reversible test rule is present, and no later approval record authorized a live edit. Production rules were not edited. The live save, reviewed `If-Match` POST, reload persistence, and restoration checks remain held until an inert rule is approved. Isolated fixtures covered those mutations.

## QA-I

Hosted CI on product revision `bbafc01892c44fc507fbe5703a5b1ba9ecda8762` from [PR #492](https://github.com/leorami/pierloom/pull/492) passed, including nginx-fixture job `159693108899` and browser job `159693108911`.

Prior local Node `v24.22.3` targeted checks on the same product source remain the isolated qualification:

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

Those isolated checks cover anonymous 401, Origin denial, gzip revision preservation, stale 412 with required re-read and new review, malformed or contradictory revision, and uncertain save with no automatic retry. Fault injection stayed on disposable fixtures. This continuation did not change product source.

## Designer-I and Experience-I

The same running revision was inspected again in a disposable Chromium context. Desktop 1365×900, phone 390×844, and compact 320×720 were checked in dark and light themes. Add notification, Close, Disable, Edit, Test, and Recycle stayed reachable. No page overflow or modal horizontal clip was measured. Compact Add wrapped onto two lines and remained usable.

Keyboard: Escape closed the dialog. Opening still does not move focus into the dialog; Tab from the open dialog reached a background Demote control. That initial-focus gap is baseline. Review confirm was not exercised on a live production rule.

Disabled Add was not visible on the live verified read. Isolated fixture frames from the prior qualification remain the disabled-Add evidence.

## Canonical pixels

Original desktop, mobile, and compact frames were recaptured from the reused running revision and delivered privately for Designer-I and CTO-I review. Retrieval of those original bytes from the owner's private agent store matched the captured SHA-256 values. The originals were not committed, not posted to the public repository, and not shown in this receipt. Origin `list_namespaces` remained empty, so Origin was not the delivery channel. Visual acceptance stays held until Designer-I and CTO-I inspect the private originals.

| Frame | SHA-256 | Classification |
| --- | --- | --- |
| canonical-desktop-dark-populated.png | `bfcff6a9f0931854a659053ab1b225a364c7c81cfc18f433f0213fc1a9089413` | owner-private |
| canonical-desktop-light-populated.png | `7b7ccc32f256527992eb0fde43edb5a9b7c0ef9023b215b6a61ff3bb62cb8954` | owner-private |
| canonical-mobile-populated.png | `db532bf45bd055bac6be9b6d024ffc22d847132ed44d5204ff12548bfda39b23` | owner-private |
| canonical-mobile-light-populated.png | `54d738a542927a722a45de18716ae3ed6708db8cee529d402db0cced13a4ba41` | owner-private |
| canonical-compact-populated.png | `0e940811953171aa4b3961529571d6fb9e52873e9a6bc93db577de2641b5bc6a` | owner-private |
| canonical-compact-light-populated.png | `37837f277819bebe5dffa78e225d482fadf89491e8d8585ed7e864f543ca3cf4` | owner-private |

## Remaining blocks

1. **Live save and restoration held.** No approved inert reversible test rule is present. Production delivery rules were not edited.
2. **Visual acceptance held.** Private originals were delivered for Designer-I and CTO-I review. Firsthand visual judgment is still required.
3. **Owner UAT held** pending CTO-I review.

## Mutations and preservation

This continuation reused the already activated canonical runtime and did not replace containers. Immediate inverse holds remain stopped and available. Live notification store writes: none. Live POSTs from the Applications journey: 0. The authorized session was used without printing credentials. No merge, deploy, credential change, or owner UAT request follows from this receipt.

Stop for CTO-I review.

## CTO-I closeout checkpoint — 2026-12-24

The owner explicitly approved and accepted the plan. That decision is recorded against the activated product revision `bbafc01892c44fc507fbe5703a5b1ba9ecda8762` and the Engineer-I return `d055bbcea5238b48a456cf6e4ffecbbc4274abe7`. This checkpoint records the owner decision. The frozen qualification remains **BLOCKED** and OWNER UAT PASS remains unrecorded.

CTO-I reconciled the return against the frozen handoff, the remote branch and protected main. The return changes the evidence record only. The owner-host receipt supports source identity, single-runtime preservation and signed-in opening/reopening through gzip with the exact revision header. Hosted authorization, conditional writes and failure recovery remain source-qualified.

Two closeout gates remain:

1. An approved inert test rule is required for the canonical reviewed save, reopen, and restoration journey. Existing production delivery rules remain untouched.
2. The receipt records private delivery and hash verification. The original bytes are still unavailable to reviewers in this session. Designer-I and CTO-I must inspect the canonical originals via the existing approved private transport. Earlier synthetic originals do not establish that gate.

Retro: retaining and rehearsing the live inverse protected the activation, and the exact revision header enabled safe verified reads under compression. The first activation exposed the need for no-follow health checks on protected routes. Future handoffs should confirm the approved test rule and reviewer access to private originals during preflight. The existing focus backlog remains outside this acceptance scope.

The assignment remains stopped for CTO-I review. Keep the canonical runtime and rollback intact. No closed milestone, release claim, or next assignment follows from this checkpoint. Merge, release and further deployment remain separate decisions.
