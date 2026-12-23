# REL-04 Intelligent Recovery

**Lifecycle:** RETURNED / STOPPED
**Implementation branch:** `engineer/pierloom-rel04-intelligent-recovery-20261215`
**Implementation commit:** `72957fff92e2d064ed7610f52cda9796214f5547`
**Prior receipt tip:** `236a5dd0525212ce27ae7cdcd04dca2dc0f69c22`
**Parent product:** `6e388e2760886bff6e0be607dfe99c4b798673fc`
**Running proxy:** `b13e9689fb4184ba07b8e65af196167c32c9cdc5a9e7fb416cd3de7df2862d2f` (`dev-proxy`, still running REL-03)
**Protected main:** `590bcf2a980b434f533ddacac43a24a777a933e7` (unchanged)
**Not activated:** this generation was not built into the running proxy and was not merged.

No REL-04 engineer branch or pull request existed before this work. Draft [PR #467](https://github.com/leorami/pierloom/pull/467) remains the REL-03 qualification record and was not edited.

## What landed

Designer-I behaviors were ported onto the REL-03 files. Those pull requests stay open and were not merged. `main` is not an ancestor of REL-03.

- #450: Health distinguishes healthy, partial, unknown, conflict, and reported error. A missing, empty, invalid, or future timestamp stays `Unknown`. A zero conflict count is not painted healthy unless that timestamp is usable. A legacy warning links to the conflict card without inventing a count. Retrieval completeness stays separate from that system-health judgment.
- #470: One route-check renderer keeps the qualified `localhost` label and `Reported checks` group. Invalid, transport, explicit no-response, missing, and absent-target results stay distinct. A canonical numeric string remains an observation. Forced-colors and a last-scan caption were added. That pull request was not merged.
- #453 and #454: The versioned shared shell (`common.v230-b3b9857c1891.js`, `common.v230-6796b1202962.css`) and the dashboard dialogs focus Cancel, trap Tab, dismiss confirmations on Escape, and keep errors until dismissed. Unversioned `status/common.js` and `status/common.css` stay the frozen V214 bytes.
- #465 and #466: The conflict review is a button with a real count or a warnings-only label. It focuses the conflict heading and returns focus on dismiss. Per-target chips separate an observed response, including 308 as a redirect, from no response, not reported, and an absent target list. A route with no measured status is no longer classified as a server error.

The Check Route card now has one recovery review:

- Observed fields come only from the route-check payload.
- Public tunnel availability and destination health stay unknown unless that payload contains them.
- A hypothesis appears only when a completion has `usedAI: true` and every cited evidence id was observed.
- `explainLocalCalliopeCapability` still answers general Ask questions and cannot satisfy this review.
- One scoped change can be authorized only after confirmation. Cancel and Escape record no authorization.
- Success is a later read-only HEAD, not the action response.
- The disposable proof uses the existing observe, propose, approve, and apply sequence, then restores the prior route bytes. It does not touch the running container.

## Local qualification

Worktree `/private/tmp/pierloom-rel04-intelligent-recovery`. The running proxy was not restarted.

- Historical health and the design evidence test: 13 pass, 0 fail. `v216-response-contract` was not edited.
- Reported route checks and `pierloom-route-response-evidence`: 6 pass, 0 fail.
- Source-contract status bundle, connection-experience gate, intelligent recovery, and release lanes: 80 pass, 0 fail.
- Calliope consolidation set: 132 pass, 0 fail.
- Playwright, headless Chromium, `python -m unittest tests.visuals.test_pierloom_intelligent_recovery_browser`: 2 tests, 0 failures.
- Playwright, `tests.visuals.test_v223_application_cards_browser.ApplicationCards.test_reported_route_responses_are_explicit_and_readable`: 1 test, 0 failures, desktop light, mobile dark, and compact forced colors.

The owner-equivalent journey selected `/alpha-web/`, showed the 502 observation and the two unknown measurements, withheld an invented cause, cancelled with Escape, authorized one scoped change, and marked success only after a second read-only check. Every POST in that journey was `/devproxy/api/ai/audit`. A missing scan time rendered `Unknown`, and the zero conflict count did not use the healthy class.

A full local pure-node lane reported 1761 pass and 8 fail. The failures were in untouched files and matched this machine: no disposable nginx, notification pin rejection, an install-safety timeout, and release-custody identity on a dirty tree. Hosted lanes are the record for those files.

## Original pixels

| File | Pixels | SHA-256 |
| --- | --- | --- |
| `desktop-light-outcome.png` | 325×549 | `fb9721f1e22a6ed9f27991afe336c499f2e4270f2b314721a0cac89a19cbff86` |
| `desktop-light-health.png` | 1333×47 | `1ccffb9b83c444c13f0414956a1e5f4ac864cfe02b83bb61bff8481a34d9cba2` |
| `desktop-dark-conflict.png` | 170×44 | `34397116c93b7ca9a3465ef645ad1b7e5cfa047534ab5bfa9d4602cec14713f0` |
| `desktop-light-unknown-scan.png` | 758×340 | `16f8a32cd9c01a826efff6453a42dbc0c2bc60dc92be972c876fbb8ad39b4151` |
| `desktop-light-route-evidence.png` | 1365×900 | `63c2e77c591fc864cf7b9c67fa9b282a3c4a8ee5f9d383be00464a69c20a3aa3` |
| `mobile-dark-route-evidence.png` | 390×844 | `8b4293914cdeb0133a3e407dbd2b3d0c72a1b43d4b13ac3fd30af8694511b243` |
| `compact-forced-route-evidence.png` | 320×640 | `23bad9e42e43f35e7b28f3ff2519ed29442e27b84c21baf47e36da44935481f6` |
| `mobile-light-review.png` | 316×528 | `de8c7825c41a4306014b950ceeaffe5b8bab4f2b4487ca7832647b2874c7b879` |
| `compact-dark-review.png` | 246×661 | `a7160086575a8e6f60d12709a035f92efd939c34a5d8d8bfcdf7ce0a466cfc1a` |
| `short-light-review.png` | 246×661 | `034c43a3eeaaeffb130d1ef5699836769d6e52c0ba76adf9f417a73337c5a66f` |
| `enlarged-light-review.png` | 316×1231 | `325d322e30b59c2d17e6e003b6fb984070868e00c83c221f31d40b0d252fae68` |
| `forced-light-review.png` | 325×529 | `55ad68594b15b8ed235753a530be9da7413f422f1d809e838cd5a5577c7da6ff` |

## Later repair

The record above describes implementation commit `72957fff`. The authorization control it mentions was removed afterwards: it changed only a page variable, and the dashboard cannot apply a change. Check Route is read-only. The review now ends with `Since the last check`, which compares checks of the same route during one page visit. The panel heading is now `Route check review`. Where this record says the browser journey authorized a change or marked success, that describes the removed control.

The six review and outcome files were regenerated and replace their rows in the table above:

| File | Pixels | SHA-256 |
| --- | --- | --- |
| `compact-dark-review.png` | 246×659 | `c4f0ca6e0aef48a50a350c58b85064749b84f9427394a0678759c307fa17126b` |
| `desktop-light-outcome.png` | 325×526 | `e3b9f7cbec9e4943b5498d0147d98b88778f04893bf87c23595d19e7b5ac3de9` |
| `enlarged-light-review.png` | 316×1224 | `430b10283c6048f1ed683021eed88a55e05d45f2e3947b05e0f42e2ca8827d0c` |
| `forced-light-review.png` | 325×526 | `e135929a17b24e3afaa32a584588475eb6086fa679f10e1c08f6b920c6e9bb03` |
| `mobile-light-review.png` | 316×526 | `aac9bb90811f7c5ae0f8041aed47b63cb167fae118ea88c975a27e219c99e95e` |
| `short-light-review.png` | 246×659 | `20238317d96cca32070a77c9cad081c28f37579bce6f1ce0162e62e732bcd43d` |

A further correction scoped the comparison wording to the check itself, because a route can be installed from the same page. An install attempt now clears the earlier checks. A check still in flight when an install starts is stored again when it answers.

## Stop

REL-03 `6e388e27` remains the running product on `b13e9689fb41`. Do not activate REL-04 before independent CTO-I qualification and an explicit production authorization.
