# Pierloom notification revision qualification — Engineer-I receipt

Engineer-I qualification of `docs/handoffs/PIERLOOM_NOTIFICATION_REVISION_QUALIFICATION.md`. This is source, isolated-fixture, and authorized-runtime evidence for CTO-I review. It is not a merge, deployment, proxy replacement, public release, or owner acceptance.

## Lifecycle

No coordination issue or pull request exists for this assignment. GitHub records therefore have no STARTED, RETURNED, or STOPPED comment for this cycle. This receipt is the terminal Engineer-I return. The observed lifecycle is RETURNED and STOPPED for CTO-I source and runtime review.

Open designer and experience pull requests, including #477, were left unchanged. Protected `main` remained `1e3ccfcbd9f6c11d0eb01f89039d584170d4d417`. The assignment began at pinned `cto/pierloom-003-notification-revision-20261224@1f2e29fc7bfde564c2ad79a180ba27fe17c41459`. CTO code commit remains `2589c311c645ba1d2fd3e2e8e1d880f277ff4c0d`.

The owner checkout `/Users/leorami/Development/pierloom` stayed dirty `master@aab3fbc2965e4ff4ef6a286bafa28185aa32ec13` with 16 porcelain entries. Work ran in isolated worktree `/private/tmp/pierloom-003-notification-revision-20261224`.

Origin lock on `leorami/project-template@81204332cd912a827ab201325805e562c6eb5c18`: `CORE_PROTOCOL_LOCK.json` blob `1a13179679ce9cf1172ac1506f2d37019a4b021d`. This repository still does not vendor `CORE_COLLABORATION_PROTOCOL.md`.

## Source identity

| Item | Value |
| --- | --- |
| Repository | `leorami/pierloom` (id `1049333078`) |
| Branch | `cto/pierloom-003-notification-revision-20261224` |
| Assignment pin | `1f2e29fc7bfde564c2ad79a180ba27fe17c41459` |
| Tested product source | `7d069fc4802614f2e0f4d00e4df6b49d865039f4` |
| Tested source tree | `5b4adf9b2b3cb41f36bddea240bc8eef4b22634a` |
| This receipt | the later commit that adds only this file |
| Candidate sidecar SHA-256 | `3ba5aca604e34fd22e6e503dfa5b156e95568bdbf0b40944875c1011492ad700` |
| Candidate immutable JS SHA-256 | `e1ab00e828e18aafca5e8fd15585496383cd20395217cbae73687eef5fc8b845` |
| Candidate `status/status.html` SHA-256 | `b44ab31b351694fd47c51ad491816e47722f66fc2c80effc2222dbc3dd1119f9` |
| Candidate HTML blob | `0884d510b4ea9a23b40840180470eb7215031a7b` |
| Local Node | `v24.22.3` |
| Hosted Node images | `node@sha256:116b800c3754b440ee0aa3ed2f20f5bf3d99a554bfd9adeea09ea8017f6e85f5` |
| Hosted nginx image | `nginx:1.26.3-alpine` digest `sha256:1eadbb07820339e8bbfed18c771691970baee292ec4ab2558f1453d26153e22d` |

The product change on this branch is the disabled `.btn` appearance in `status/status.html` plus the matching browser assertion. Candidate sidecar and immutable renderer bytes are unchanged from the assignment pin.

## In-scope defect

Designer-I found that a DOM-disabled **Add notification** still looked enabled. `.btn` used `appearance: none` and `cursor: pointer`, and the page had no `.btn:disabled` rule. The committed style is:

```css
.btn:disabled,.btn:disabled:hover{opacity:.45;cursor:not-allowed;transform:none;background:var(--btnBg)}
```

`test_unverified_read_is_not_writable` now asserts disabled state, opacity below `0.6`, and cursor `not-allowed`. Designer-I rechecked the post-fix synthetic frames and passed the disabled-Add check.

## Hosted CI

Pin SHA `1f2e29fc7bfde564c2ad79a180ba27fe17c41459`: [run 51648500808](https://github.com/leorami/pierloom/actions/runs/51648500808) succeeded. Nginx fixture 30 pass, 0 fail, 0 skip, including `nginx preserves the exact notification revision through gzip and redirects anonymous callers`. Browser 168 pass, including 16 notification-rules tests.

Tested product source `7d069fc4802614f2e0f4d00e4df6b49d865039f4`: [run 51651465144](https://github.com/leorami/pierloom/actions/runs/51651465144) succeeded.

| Lane | Job | Result |
| --- | --- | --- |
| lane-manifest | `159658290180` | 2/2 |
| nginx-fixture | `159658419281` | 30 pass, 0 fail, 0 skip |
| browser | `159658419191` | 168 pass, 0 fail, 0 skip; notification rules 16/16 |
| installer-macos | `159658419195` | 18/18 |
| libsignal-native | `159658419226` | 11/11 |
| pure-node 22 shard 0 | `159658419531` | 463/463 |
| pure-node 22 shard 1 | `159658419618` | 475/475 |
| pure-node 22 shard 2 | `159658419711` | 462/462 |
| pure-node 22 shard 3 | `159658419572` | 460/460 |
| pure-node 24 shard 0 | `159658419681` | 463/463 |
| pure-node 24 shard 1 | `159658419512` | 475/475 |
| pure-node 24 shard 2 | `159658419666` | 462/462 |
| pure-node 24 shard 3 | `159658419654` | 460/460 |

The nginx fixture stayed on hosted CI. It was not started on the owner host. Local `notification-store-nginx.test.cjs` was not executed here.

The hosted lanes above ran on the tested product source, not on this receipt commit.

## Local checks on tested product source

Node `v24.22.3` targeted checks on `7d069fc4802614f2e0f4d00e4df6b49d865039f4`:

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

107 pass, 0 fail, 0 skip, exit 0. Workspace package source-drift cleared after the product commit.

`PYTHONPATH=. /Applications/Xcode.app/Contents/Developer/usr/bin/python3 -m unittest tests.visuals.test_pierloom_notification_rules_browser`: 16 tests, OK, exit 0.

Those 16 browser tests cover opening without POST, denied and login-redirect reads, missing or contradictory revision evidence, exact `If-Match` save, stale 412 with a required re-read and new review, uncertain save with no automatic resubmission, compact recovery, and review keyboard cancel.

Isolation checks on the same Node run cover anonymous 401, expired or unknown session denial, cookie POST denied Origin, stale `If-Match` 412, and public sidecar health.

## Canonical runtime

Authorized app: `http://127.0.0.1:8080/status`.

| Flag | Observation |
| --- | --- |
| `SOURCE_CURRENT` | false. Loaded sidecar, served HTML, and served immutable JS are not the candidate. |
| `SINGLE_RUNTIME` | true. One `dev-proxy` on loopback 8080/443 and one `dev-proxy-config-api`. |
| `NO_SHADOW_APPS` | true. This qualification started no second product UI or sidecar. |
| `REAL_APP_VERIFIED` | partial. The signed-in Applications journey ran on the live app. Candidate review, save, and reopen did not, because the candidate is not loaded. |
| `OWNER_WORK_PRESERVED` | true. Owner checkout, live containers, notification store, and rollback holds were not modified. |

Live identities, rechecked after the product commit:

| Item | Live | Candidate |
| --- | --- | --- |
| Sidecar `notificationsAPI.js` | `3f36efbd96aeccb208188c470ebe6a263b91dde85c41eeada440bcb9a87d559b` from `api-003notifications20261223/candidate` | `3ba5aca604e34fd22e6e503dfa5b156e95568bdbf0b40944875c1011492ad700` |
| Served HTML SHA-256 | `c79b252f694d46d0899bf823399e101a0a504d00cbbcd95684bb4dfab1617119` | `b44ab31b351694fd47c51ad491816e47722f66fc2c80effc2222dbc3dd1119f9` |
| Served notification JS | `notification-rules.v233-0f0d27eb8f55.js` SHA-256 `0f0d27eb8f556239f7dda30c12b0bdb09395bd3f8beabbd6e812c45015ff35ac`, no revision-header reader | `notification-rules.v234-e1ab00e828e1.js` SHA-256 `e1ab00e828e18aafca5e8fd15585496383cd20395217cbae73687eef5fc8b845` |
| Proxy container | `8392dc9e1ab68957830cd78e1afa42c6bd5867677bba9f2b2bca3031ecbd5517` started `2026-12-24T01:14:47.979847335Z` | unchanged |
| API container | `40f0bd3e63f0b04d67902436066506f002cc91012b870272befdac2c8b2ade8f` started `2026-12-24T04:14:45.229017886Z` | unchanged |

Signed-in live GET through the proxy negotiated gzip, returned a weak ETag, omitted `X-Pierloom-Store-Revision`, and reported store state `present`. Opening a route bell sent no POST. The dialog phase was `unverified`. Reload and reopen stayed `unverified` with 0 POSTs.

Anonymous `/status` and `/devproxy/api/notifications` returned 302 to `/admin/login`. Anonymous sidecar GET returned 401. Sidecar health returned 200 `{"ok":true}`. Public `/health.json` returned 200.

Live review, save, reload persistence, stale 412 induction, and uncertain-save recovery were held. No approved reversible live rule was used. No live POST was sent. Fixture mutations stayed inside disposable stores and were cleaned by the tests.

## Designer-I review

Designer-I compared original synthetic frames with the intended dialog in [PROJECT_DESIGN_DIRECTION.md](../design/PROJECT_DESIGN_DIRECTION.md#applications-notification-rules-through-compression-2026-12-24).

Pin-SHA fixture frames in `/private/tmp/pierloom-003-notification-revision-evidence/fixture/` passed layout, copy, review, and recovery. The remaining defect was the enabled-looking disabled Add control. Collapse chevrons on captured review frames pointed right while collapsed.

Post-fix frames in `/private/tmp/pierloom-003-notification-revision-evidence/fixture-after-disabled-style/`:

| Frame | SHA-256 | Add |
| --- | --- | --- |
| desktop-light-review.png | `5aa8f3384048c73286b45c2fb5106320996be015b9785df67f4136c8dec901fd` | disabled, opacity 0.45, cursor not-allowed |
| desktop-light-unverified.png | `fc3d195e9beaeb278c0dd17557099309561900dd1e40734864675e5b50216ebd` | disabled, opacity 0.45, cursor not-allowed |
| desktop-light-conflict.png | `4ec92e2fa117d30f1edc829bc0efd0534dbfc3f68a0d9b259f6f85f8c1bfee29` | disabled, opacity 0.45, cursor not-allowed |
| mobile-390-light-uncertain.png | `afa8dc020c9000bd14c56597b955e0f16a4b163586856d846364d2a07eafdf70` | disabled, opacity 0.45, cursor not-allowed |
| desktop-dark-review.png | `e62d66cbdd7c13dfbf50f1461dd820aa58ba2e1f543a4c27616ca6db14195628` | disabled, opacity 0.45, cursor not-allowed |

Designer-I passed those five frames. Add stayed readable. Close and Re-read stayed full strength. Classification: `synthetic_no_owner_data`. These frames establish fixture behavior. They are not canonical candidate pixels.

Keyboard notes from source and tests, not a live candidate keyboard pass: review focuses Keep editing; Escape and Keep editing restore the originating Disable control. Opening still does not move focus into the dialog, and list close still does not return focus to the bell. Those gaps predate this change.

## Canonical pixels

Owner-private canonical frames stayed local:

| Frame | SHA-256 | Classification |
| --- | --- | --- |
| canonical-desktop-dialog.png | `d8a5e54520e9f27fc1442e718a621b4dd886503769acc1fe7e2cf859c36afe45` | owner-private-local-only |
| canonical-mobile-dialog.png | `fe59c0882e8edd6bbf3e3e89cdaf9f7c847f33c64d7184f1d215d88542117352` | owner-private-local-only |

Those frames show the live unverified recovery dialog on the current v233 renderer. They were not committed and were not uploaded. No authorized private transport delivered the original canonical bytes to CTO-I. Record `BLOCKED_VISIBLE_PIXEL_TRANSPORT`. Visual and UAT readiness stay held.

## Remaining blocks

1. **Candidate absent from the authorized runtime.** Serving the candidate requires a separately authorized activation of sidecar `utils/notificationsAPI.js` SHA-256 `3ba5aca604e34fd22e6e503dfa5b156e95568bdbf0b40944875c1011492ad700` and the status snapshot that references `notification-rules.v234-e1ab00e828e1.js` and the updated `status/status.html`. This assignment does not grant that activation, Mac service replacement, or proxy reload.
2. **Live candidate journey held.** Until that activation, the signed-in save, reload, reopen, live stale 412, and live uncertain-save recovery cannot be executed on the canonical app without affecting real rules. Isolated fixtures covered those cases.
3. **`BLOCKED_VISIBLE_PIXEL_TRANSPORT`.** Owner-private canonical originals cannot be conveyed on a permitted transport.

## Mutations and preservation

Live notification store writes: none. Live POSTs from the Applications journey: 0. Owner `.env` secrets were used only to establish the authorized session and were not printed. Rollback containers and `private-rollbacks/` were left in place. No merge, deploy, credential change, or owner UAT request follows from this receipt.

Stop for CTO-I source and runtime review.
