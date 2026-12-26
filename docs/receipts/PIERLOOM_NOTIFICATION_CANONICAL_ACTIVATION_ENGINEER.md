# Pierloom canonical notification activation — Engineer-I receipt

Engineer-I continuation of `docs/handoffs/PIERLOOM_NOTIFICATION_CANONICAL_ACTIVATION.md`. This is authorized canonical-runtime evidence for CTO-I review. It is not a merge, production deployment, public release, or owner acceptance.

The current public copy omits owner-host paths, operational identifiers, store contents, route names, credentials, original pixels, and raw `If-Match` values. Qualification findings and remaining holds are preserved.

## Reviewer-access continuation

A concurrent return at `5dd090d84435ae3acef156424032ad73f1356407` recorded BLOCKED because that executor could not reach the canonical owner runtime or the private originals. This owner-host continuation then re-attested the running product at `bbafc01892c44fc507fbe5703a5b1ba9ecda8762`, enabled approved private reviewer access to the existing canonical originals, confirmed that the earlier proof-save request trace was not retained, and repeated only the authorized save-and-restore pair on the existing disabled test rule. Both reviewed `If-Match` values were retained privately. Visual acceptance and owner UAT stay held for CTO-I review.

## Lifecycle

No coordination issue or pull request exists for this assignment. GitHub records therefore have no STARTED, RETURNED, or STOPPED comment for this cycle. This receipt is the terminal Engineer-I return. The observed lifecycle is RETURNED and STOPPED for CTO-I review. Owner UAT stays held.

Open designer and experience pull requests, including #477, were left unchanged. Protected `main` remained `bbafc01892c44fc507fbe5703a5b1ba9ecda8762`. This continuation began at pinned `cto/pierloom-notifications-canonical-activation-20261224@8bdf002d2e1d9aee6cae4435f15f98e4a831bc87`. CTO code commit remains `2589c311c645ba1d2fd3e2e8e1d880f277ff4c0d`. No primary engineer assignment was executing on a separate branch.

The owner checkout and its pre-existing uncommitted work were preserved. Work ran in an isolated checkout. The already running product revision was reused. This cycle did not restage, reswitch, or start a second runtime.

Production delivery rules were not edited. The existing disabled inert test rule was reused. No new rule was provisioned.

## Source identity

| Item | Value |
| --- | --- |
| Repository | `leorami/pierloom` (id `1049333078`) |
| Branch | `cto/pierloom-notifications-canonical-activation-20261224` |
| Assignment pin | `8bdf002d2e1d9aee6cae4435f15f98e4a831bc87` |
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
| `REAL_APP_VERIFIED` | true. The signed-in Applications journey opened the existing disabled test rule, made one reviewed save, reloaded and reopened to confirm persistence, restored only the changed field from a fresh revision, and reopened to confirm restoration. Both reviewed `If-Match` values were retained privately. |
| `OWNER_WORK_PRESERVED` | true. Owner checkout, routes, credentials, production notification rules, tunnel, and historic rollback assets were not modified. The live store changed only by the authorized save-and-restore pair on the existing disabled test rule. |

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

A private inventory before any write found five enabled production delivery rules and one disabled inert test rule whose changed field was already restored. The notification engine was not used, and Test was not used.

The earlier proof-save request trace was not retained. Nginx access logs do not record `If-Match`. The earlier proof script ended before writing its report. Restore equality had been observed, but the raw reviewed values were not kept. Direct observation therefore required repeating only the authorized save-and-restore pair on that existing disabled test rule.

Opening the dialog sent 0 POSTs. One reviewed save changed only the authorized test field. That POST returned 200. The sent `If-Match` equalled the reviewed GET revision. Reload and reopen confirmed persistence, and the rule remained disabled. Restoration then used a fresh verified revision. That restore POST returned 200. The sent `If-Match` equalled the new reviewed GET revision. Reload and reopen confirmed the original field and the disabled state. Production rules remained five and enabled. The inert rule remains present and disabled.

Both reviewed `If-Match` values were retained on the approved private reviewer channel. Their SHA-256 values, which are not the raw headers, are:

| Save | Status | `If-Match` equals reviewed GET | `If-Match` SHA-256 |
| --- | --- | --- | --- |
| Proof save | 200 | true | `7b3561eadf8a4442d22c7c2e41483951a737177387f7b3dd6ae9a83e121a7bd9` |
| Restore save | 200 | true | `a4103e7f5c98fcf501c5527d1f6544f2472d1730bb1ac9f486eb83492cf1a87b` |

The two reviewed revisions differed, as expected after the proof save. Live notification POSTs in this continuation: 2, both 200. Opening and reopening sent 0 POSTs. No notification was sent.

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

Approved private reviewer access was enabled on the owner's personal agent store. The existing eight canonical originals were left in place, indexed, and retrieved with matching SHA-256 values. The same originals and retrieval index were also placed on the current agent store so Designer-I and CTO-I can inspect them without a public upload. Origin namespaces remained empty, so no Origin byte transport was used. The originals were not committed, not posted to the public repository, and not shown in this receipt.

Pair-restored desktop and mobile frames from this observation were captured from the same running revision and delivered on that same private path. The restored dialog showed the disabled rule, Enable, Edit, Test, and Recycle. Add notification and Close stayed reachable. Visual acceptance stays held until Designer-I and CTO-I record firsthand judgment of the private originals.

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
| canonical-desktop-pair-restored.png | `515c2e6f7eb75760bc45cd39e6a82ae0168d713c4d065742945e335f508f158b` | owner-private |
| canonical-mobile-pair-restored.png | `aa80428d0ce5c1f66824e5049802b016cd56ed15637a2b14eb4e94fefbe994a7` | owner-private |

## Remaining blocks

These gates were open at the prior checkpoint. The responsive evidence was recovered and both gates are closed in the COO-I closeout below.

## Mutations and preservation

This continuation reused the already activated canonical runtime and did not replace containers. Immediate inverse holds remain stopped and available. Production delivery rules were not edited. The existing authorized inert rule remains disabled after the changed field was restored. The authorized session was used without printing credentials. No merge, deploy, credential change, or owner UAT request follows from this receipt.

## Codex firsthand desktop check — December 26, 2026

CTO-I reached the authenticated Applications page through the approved sign-in route and observed the served immutable asset `notification-rules.v234-e1ab00e828e1.js`, consistent with owner-host product revision `bbafc01892c44fc507fbe5703a5b1ba9ecda8762`. At a 1363 × 936 CSS-pixel viewport, the normal route-bell entry displayed a disabled rule and visible Add, Close, Enable, Edit, Test, and Recycle controls. Opening Edit and reviewing an unsaved draft placed focus on **Keep editing**. Escape canceled review, and Close dismissed the dialog. The reviewer did not confirm a save or send a notification.

CTO-I and Designer-I independently inspected fresh, full canonical desktop captures in dark and light from the authenticated Applications page. The populated dialog fit the viewport in each theme, the disabled state was visible, and the six controls were legible and unobstructed. The browser appearance was restored to its prior setting. Original images stayed in the private review workspace. The capture digests are `47282ae866e88526e785d52402be18adc2418c33b11b89c155a5ae8067c560bf` (dark) and `4514cc9abbd8712e8ff7621e2b949bc78aa950dcb3ddc9a7140bca8449ef9dc2` (light). These live frames supplement the prior owner-host originals.

## Owner decision and closeout checkpoint — December 26, 2026

The owner explicitly approved and accepted the completed plan. The acceptance applies to the frozen notification activation scope running at product revision `bbafc01892c44fc507fbe5703a5b1ba9ecda8762`, with prior handoff receipt head `6ecf0b2a55335edd712a11b22cd16f92ec0ede23` verified locally and on the remote. The receipt and handoff changes after the original product review were documentation only. Hosted CI, targeted checks, and the owner-host save, reopen and restore receipt support the engineering result. The remaining design evidence gate keeps formal closeout and OWNER UAT PASS pending. The active assignment and roadmap state stay open at this checkpoint.

The conditional save and fresh-revision restore proved that a reviewed edit survives reopen without enabling delivery. The immediate inverse preserved the rollback path. The significant process improvement is to preflight private evidence access at the frozen viewport widths before qualification, with a direct reviewer-readable evidence index. A repeat rule edit adds no value while the existing engineering evidence and product tree hold. PR #492 is already merged. PR #477 remains deferred. Any further merge, production deployment, or public release needs its own authorization.

## COO-I closeout — December 26, 2026

**ACCEPTED · OWNER UAT PASS.** Leo’s explicit acceptance in Pierloom 41 applies to the frozen notification activation scope at `bbafc01892c44fc507fbe5703a5b1ba9ecda8762` (tree `1ae4f680dba692a3252dd71539819152b96a096b`). This records the owner decision after closing the evidence hold. No repeat owner test or rule write was required. The assignment is closed.

- **Runtime and source.** The local Status entry returned the expected sign-in redirect. Docker showed one loopback proxy and its configuration API. Read-only SHA-256 measurements from the running containers matched the sidecar, Status HTML, and immutable notification script in the plan. The dedicated remote branch was reconciled at `240dfce0a2c30cf24cc0c1ecca0b8e23539f5dd8`. Changes from the accepted product to the closeout branch are documentation only.
- **CTO-I and Designer-I.** Both independently viewed the matching private originals in light and dark at 390 × 844 and 320 × 720, plus the restored 390 × 844 view. The dialog and actions remained legible and inside the viewport. At 320px the header and Add label wrap, and Recycle moves to its own row without obscuring any action. The restored phone frame showed the rule disabled and Enable, Edit, Test, Recycle, Add, and Close visible. QA-I matched the five originals to the recorded hashes. The previously verified desktop focus and Escape behavior still applies. No original pixels or private capture locators are included here.
- **QA-I.** All 22 [hosted checks](https://github.com/leorami/pierloom/actions/runs/51661910408) passed at PR #492 head `e445027a70cf04f0907ce51837004a9b2d857625`, which has the exact accepted tree. Browser and nginx fixtures cover narrow recovery controls, stale revisions, unreadable receipts, and no automatic write retry. The private canonical trace confirms the reviewed save persisted and was restored with a fresh revision. Canonical responsive inspection used populated or restored states. Recovery fault handling was exercised in isolated fixtures. No notification was sent.

**Retrospective.** Conditional save and restore proved the operator journey while preserving rollback. For future visible work, test reviewer access to every required private viewport before qualification.

**Disposition.** PR #492 is merged. PR #477 remains deferred. Draft #493 is separate and remains open. There is no coordination issue for this assignment. The next actionable review is to reconcile #493 with the living sizing canon and qualify it against the accepted product as a separate cycle. Merge, deployment, and public release require separate authorization.
