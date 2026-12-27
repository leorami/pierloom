# Applications conflict review stays keyboard-reachable during report re-read

December 26, 2026 · Codex COO-I · local source qualification.

Base `f1e493f246d148b2c88ee1da4e7745d95c3c7f7a`. This work adapts the behavior proposed in [PR #468](https://github.com/leorami/pierloom/pull/468) at `b5890dcfa6f90ca349928243c5e8afeba73314c1` to the currently reachable Applications surface. The current product already has the Review action and conflict-card navigation from the concern tracked in [#465](https://github.com/leorami/pierloom/pull/465). #468 and #465 remain open for disposition after integration review. The stale configuration contributions [#469](https://github.com/leorami/pierloom/pull/469) and [#478](https://github.com/leorami/pierloom/pull/478) remain open. Their editor has no reachable entry in current Applications and is outside this scope.

An operator who returns to the Review action while a last-scan report is loading can continue with the same button after counts change or only warnings remain. If the focused action is removed, focus moves to the Workspace evidence heading. A failed read keeps the displayed evidence and focus. Focus elsewhere stays there. The refresh announcement remains in flow above the summary so it cannot cover the focus indicator.

The red browser check reproduced focus loss at 1365px and 320px using the real header re-read and an intercepted delayed response. The corrected regression covers warnings, unavailable responses, disappearance and unrelated focus. No route edits, scans or model calls occur. Designer-I and QA-I reviewed the integration against the actual entry point. Gina implemented and tested it as the sole source writer.

All 33 tests in the intercepted First Use Recovery, Frontend Truth and Integrated Workspace suites passed. The new browser assertion also checks that the focus target is unobscured on compact screens.

| Inspected original fixture capture | SHA-256 |
| --- | --- |
| Desktop light, warning review focused | `87334dbbd66a7aefde4e30f65efc7665de5564f6f7c894bb12b26bad4983b395` |
| 320px dark, evidence heading focused | `e503d71e227601b2c74d8c30bfca8e2890107d90dbeef8c81c1f2b9888286b0e` |

Applications HTML SHA-256 `e413afbb8122d848c81697d7e5b7144dbaa9ea6badbaf5fcfde7898fabaad44e`. The captures use the actual page and synthetic report fixtures. Scope stops before merging, activating the candidate, or owner UAT. Canonical Pierloom remains at the accepted compact controls revision.

## Independent integration review

Candidate code `4676798fdffa657987b9f35302c304de6224b7da` was reviewed against remote main `f1e493f246d148b2c88ee1da4e7745d95c3c7f7a`. Acceptance is limited to the existing header report re-read, continuity of the real Review control, visible keyboard fallback when the control disappears, truthful failed-read handling, and preservation of unrelated focus. No report endpoint, permission, route mutation, persistence, or scan behavior changed.

The local rerun of First Use Recovery, Frontend Truth, and Integrated Workspace passed all 33 tests on the exact code revision. Designer-I independently reviewed the original 1365px light and 320px dark fixtures and found both focus targets and the refresh announcement clear. QA-I independently ran the exact First Use Recovery focus regression in Chromium and passed both viewports. Gina also verified the retained button's keyboard entry into the conflict card and the visible fallback at 1365px, 320px, and 390px in forced colors. The normal signed-in Status URL was used in a disposable browser context with the candidate HTML and synthetic report responses intercepted for that context alone. Candidate responses, layout, and the absence of writes were checked. The 390px forced-colors original has SHA-256 `8fa499a06673231804e4c7bd7e03762be3d288209f841651eec7b6a2ef03b451`.

A separate unmodified browser response verified authenticated canonical Status at SHA-256 `b44ab31b351694fd47c51ad491816e47722f66fc2c80effc2222dbc3dd1119f9`. Canonical Dashboard still matched the compact controls activation, public health returned 200, and the immediate rollback proxy remained stopped and available. No second server was started. The review disposition is **qualified for merge review**. The remaining gates are explicit merge approval, canonical activation, and source-matched owner UAT. The prior compact-controls physical-touch evidence remains open.
