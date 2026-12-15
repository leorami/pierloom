# REL-04 Intelligent Recovery

**Lifecycle:** RETURNED / STOPPED
**Implementation branch:** `engineer/pierloom-rel04-intelligent-recovery-20261215`
**Implementation commit:** `9dd37230d9e5492b04ba4466de14673b0c1bb4b1`
**Parent product:** `6e388e2760886bff6e0be607dfe99c4b798673fc`
**Running proxy:** `b13e9689fb4184ba07b8e65af196167c32c9cdc5a9e7fb416cd3de7df2862d2f` (`dev-proxy`, still running REL-03)
**Protected main:** `590bcf2a980b434f533ddacac43a24a777a933e7` (unchanged)
**Not activated:** this generation was not built into the running proxy and was not merged.

No REL-04 engineer branch or pull request existed before this work. Draft [PR #467](https://github.com/leorami/pierloom/pull/467) remains the REL-03 qualification record and was not edited.

## What landed

Designer-I behaviors were ported onto the REL-03 files. Those pull requests stay open and were not merged. `main` is not an ancestor of REL-03.

- #450: Health distinguishes healthy, partial, unknown, conflict, and reported error. A missing timestamp reads "Not reported." A legacy warning links to the conflict card without inventing a count. Retrieval completeness stays separate from that system-health judgment.
- #453 and #454: The versioned shared shell (`common.v230-2f4f1a9331c0.js`, `common.v230-6796b1202962.css`) and the dashboard dialogs focus Cancel, trap Tab, dismiss confirmations on Escape, and keep errors until dismissed. Unversioned `status/common.js` and `status/common.css` stay the frozen V214 bytes.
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

Node.js, this worktree, one run: 50 pass, 0 fail. That includes the REL-03 connection-experience gate (`# tests 68`, `# fail 0`), the new recovery tests, health and conflict design tests, secure dashboard actions, report trust, shared-shell and versioned-asset checks, and the V221 model-unavailable Ask fallback.

Playwright, headless Chromium, `python -m unittest tests.visuals.test_pierloom_intelligent_recovery_browser`: 2 tests, 0 failures, 10.536s.

The owner-equivalent journey selected `/alpha-web/`, showed the 502 observation and the two unknown measurements, withheld an invented cause, cancelled with Escape, authorized one scoped change, and marked success only after a second read-only check. Every POST in that journey was `/devproxy/api/ai/audit`.

Hosted pure-node, browser, nginx-fixture, and release-contract lanes were not started. This receipt does not claim those gates.

## Original pixels

| File | Pixels | SHA-256 |
| --- | --- | --- |
| `desktop-light-outcome.png` | 325×549 | `fb9721f1e22a6ed9f27991afe336c499f2e4270f2b314721a0cac89a19cbff86` |
| `desktop-light-health.png` | 1333×47 | `1ccffb9b83c444c13f0414956a1e5f4ac864cfe02b83bb61bff8481a34d9cba2` |
| `desktop-dark-conflict.png` | 170×44 | `67dd98a138d2839188a4e991d8cb3d8b69f806961ff2fc4bc84aeca799ef8d97` |
| `mobile-light-review.png` | 316×528 | `de8c7825c41a4306014b950ceeaffe5b8bab4f2b4487ca7832647b2874c7b879` |
| `compact-dark-review.png` | 246×661 | `a7160086575a8e6f60d12709a035f92efd939c34a5d8d8bfcdf7ce0a466cfc1a` |
| `short-light-review.png` | 246×661 | `7dec3acce7a20d6ba9c0014cb57b664859dcf3482a49f023fd1261eb2f652085` |
| `enlarged-light-review.png` | 316×1231 | `325d322e30b59c2d17e6e003b6fb984070868e00c83c221f31d40b0d252fae68` |
| `forced-light-review.png` | 325×529 | `55ad68594b15b8ed235753a530be9da7413f422f1d809e838cd5a5577c7da6ff` |

## Stop

REL-03 `6e388e27` remains the running product on `b13e9689fb41`. Do not activate REL-04 before independent CTO-I qualification and an explicit production authorization.
