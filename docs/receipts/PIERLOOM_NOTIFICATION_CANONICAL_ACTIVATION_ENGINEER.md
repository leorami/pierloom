# Pierloom canonical notification activation — Engineer-I receipt

Engineer-I continuation of `docs/handoffs/PIERLOOM_NOTIFICATION_CANONICAL_ACTIVATION.md`. This is authorized canonical-runtime evidence for CTO-I review. It is not a merge, production deployment, public release, or owner acceptance.

The current public copy omits owner-host paths, operational identifiers, store contents, route names, and original pixels. Qualification findings and remaining holds are preserved.

## Reviewer-access continuation

**Disposition: BLOCKED.** Branch start was `8bdf002d2e1d9aee6cae4435f15f98e4a831bc87`. The prior owner-host receipt attested the running product at `bbafc01892c44fc507fbe5703a5b1ba9ecda8762`. This review independently matched the committed sidecar, HTML, and immutable renderer hashes to that receipt. The canonical owner runtime was unreachable from this executor, so its current process, mount, and health were not re-attested here.

- **Private originals:** The prior receipt records delivery to the owner's private agent store. The current workspace and connected file stores yielded no matching originals. No authenticated reviewer connection to the private store was available. Automatic browser approval rejected the attempted origin because it was not established as an approved transport. No reviewer grant was applied and no private pixels were retrieved or published. Designer-I and CTO-I visual acceptance stays held.
- **Proof-save trace:** No retained proof-save request trace was recovered through accessible sources. The prior receipt still supports the observed restoration `If-Match` only. Source confirms the client binds requests to the reviewed revision, but cannot attest a past request. The handoff requires direct proof-save observation, so that gate stays open.
- **Preservation:** This continuation sent no notification-rule writes or test notifications and made no runtime, routing, credential, or rollback changes. No second runtime was started. The prior receipt records the restored test rule as disabled and its inverse assets as available.

The exact dependency is the approved private agent-store reviewer connection, plus authorized owner-host browser evidence access if the existing trace cannot be recovered there. If direct proof remains necessary after recovery is exhausted, the allowed write scope is the two reviewed requests on the existing disabled test rule, with both reviewed revisions and their matching request headers retained privately. Stop for CTO-I review. Owner UAT remains held.

## Lifecycle

No coordination issue or pull request exists for this assignment. GitHub records therefore have no STARTED, RETURNED, or STOPPED comment for this cycle. This receipt is the terminal Engineer-I return. The observed lifecycle is RETURNED and STOPPED for CTO-I review. Owner UAT stays held.

Open designer and experience pull requests, including #477, were left unchanged. Protected `main` remained `bbafc01892c44fc507fbe5703a5b1ba9ecda8762`. This continuation began at pinned `cto/pierloom-notifications-canonical-activation-20261224@3d60edd99f0361f91f15985886689d5e95654a91`. CTO code commit remains `2589c311c645ba1d2fd3e2e8e1d880f277ff4c0d`.

The owner checkout and its pre-existing uncommitted work were preserved. Work ran in an isolated checkout. The already running product revision was reused. This cycle did not restage, reswitch, or start a second runtime.

The owner authorized provisioning one inert test rule if none was available. That authorization was used. Production delivery rules were not edited.

## Source identity

| Item | Value |
| --- | --- |
| Repository | `leorami/pierloom` (id `1049333078`) |
| Branch | `cto/pierloom-notifications-canonical-activation-20261224` |
| Assignment pin | `3d60edd99f0361f91f15985886689d5e95654a91` |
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
| `REAL_APP_VERIFIED` | true. The signed-in Applications journey provisioned one inert rule, made one reviewed save, reloaded and reopened to confirm persistence, restored only the changed field from a fresh revision, and reopened to confirm restoration. |
| `OWNER_WORK_PRESERVED` | true. Owner checkout, routes, credentials, production notification rules, tunnel, and historic rollback assets were not modified. The live store changed only by the authorized inert rule and the later restored field. |

This continuation verified the running revision in place. Immediate inverse holds from the earlier activation remain stopped and available on the owner host.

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

API hardening remained user `504:20`, read-only root, cap-drop ALL, and `no-new-privileges`. Ports stayed loopback. The existing ngrok container stayed running. Historic holds were not reused.

Anonymous `/status` returned 302 to `/admin/login`. Anonymous sidecar GET returned 401. Sidecar health returned 200. Public `/health.json` returned 200. Untrusted Origin login returned 403.

## Signed-in journey

A private inventory before any write found five enabled production delivery rules and zero disabled rules. No inert rule was available, so one inert rule was provisioned through the signed-in review boundary. The create wizard stores a new rule as enabled, so a second reviewed save disabled that rule before the proof edit. The notification engine was not running, the bridge was not listening, and Test was not used.

After the inert rule was disabled, one reviewed save changed only the authorized test field. The save returned 200 and persisted across reload and reopen. Restoration then used a fresh verified revision. The restore POST returned 200 with `If-Match` equal to that reviewed revision. Reload and reopen confirmed the original field and the disabled state. Production rules remained five and enabled. The inert rule remains present and disabled.

Live notification POSTs in this continuation: 4, all 200. Opening and reopening sent 0 POSTs. No notification was sent.

The proof-save `If-Match` header was not retained after that browser wait ended. The restore POST was observed with the exact reviewed `If-Match`. The signed-in review client sends `If-Match` on every save.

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

The already-delivered desktop, mobile, and compact originals were retrieved from the owner's private agent store. Retrieval matched the recorded SHA-256 values. Restored-journey desktop and mobile originals were captured from the same running revision and delivered on that same private path. The originals were not committed, not posted to the public repository, and not shown in this receipt.

The restored dialog showed the disabled rule, Enable, Edit, Test, and Recycle. Add notification and Close stayed reachable. Visual acceptance stays held until Designer-I and CTO-I record firsthand judgment of the private originals.

## Canonical pixels

| Frame | SHA-256 | Classification |
| --- | --- | --- |
| canonical-desktop-dark-populated.png | `bfcff6a9f0931854a659053ab1b225a364c7c81cfc18f433f0213fc1a9089413` | owner-private |
| canonical-desktop-light-populated.png | `7b7ccc32f256527992eb0fde43edb5a9b7c0ef9023b215b6a61ff3bb62cb8954` | owner-private |
| canonical-mobile-populated.png | `db532bf45bd055bac6be9b6d024ffc22d847132ed44d5204ff12548bfda39b23` | owner-private |
| canonical-mobile-light-populated.png | `54d738a542927a722a45de18716ae3ed6708db8cee529d402db0cced13a4ba41` | owner-private |
| canonical-compact-populated.png | `0e940811953171aa4b3961529571d6fb9e52873e9a6bc93db577de2641b5bc6a` | owner-private |
| canonical-compact-light-populated.png | `37837f277819bebe5dffa78e225d482fadf89491e8d8585ed7e864f543ca3cf4` | owner-private |
| canonical-desktop-inert-restored.png | `515c2e6f7eb75760bc45cd39e6a82ae0168d713c4d065742945e335f508f158b` | owner-private |
| canonical-mobile-inert-restored.png | `ae3188271fde03045acf32119d553b75815713b6cdb6f529109cc8a1edd41611` | owner-private |

## Remaining blocks

1. **Visual acceptance held.** Private originals were retrieved and delivered for Designer-I and CTO-I review. Firsthand visual judgment is still required.
2. **Owner UAT held** pending CTO-I review.

## Mutations and preservation

This continuation reused the already activated canonical runtime and did not replace containers. Immediate inverse holds remain stopped and available. Production delivery rules were not edited. One authorized inert rule remains disabled after the changed field was restored. The authorized session was used without printing credentials. No merge, deploy, credential change, or owner UAT request follows from this receipt.

Stop for CTO-I review.
