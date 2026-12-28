# Keyboard-safe route grouping choice

Codex COO-I · source qualification against canonical base `78ba780120b2af1e6c846f4cb9047d711681570f`.

In Applications → Sort and group → Config files, Promote opens a named dialog showing the exact route and configuration filename. The two choices explain which routes the preference includes. Cancel receives visible initial focus. Escape, Cancel, and backdrop dismissal restore the invoking route action without saving. Confirming either mode sends one existing promotions request and returns focus to the same route action after rebuild. This adapts the reachable grouping chooser from [PR #475](https://github.com/leorami/pierloom/pull/475) at `5496b2f1e6af4d06eaaf81c6ffc201f92ed3ad11`; the earlier PR stays open for integration disposition. The choice changes the grouping preference through the existing API and does not alter routing configuration or authentication.

The Chromium regression failed on the baseline at both widths because the old overlay had no named modal dialog. The final 36-test run passed across Integrated Workspace, First Use Recovery, and Frontend Truth. QA-I independently passed the final focused regression at 1365px and 320px. The fixture verified zero promotion writes on dismissal, one intercepted write for each mode, intact unrelated preferences, and visible focus through rerender. The desktop correction also skips needless masonry reordering and preserves the focused node during real reorder. Clipboard assertions now wait for visible completion, addressing the timing issue observed in #496 without changing Copy behavior. No canonical promotion was written.

Designer-I reviewed the clear Cancel focus and long-path wrapping. Final captures from the candidate page with synthetic reports and preferences were visually inspected.

| Candidate capture | SHA-256 |
| --- | --- |
| Desktop light, 1365px | `9ba94f16deb7d4791788c3b62260fdc954c036754c788dd75e778a3bdeb46c73` |
| Compact dark, 320px | `fd271d90c8353629f463bc01459c92211ae6a72998f5ca95bafee06ae56db435` |

Status SHA-256 `a1e29e153ccee40ffba7764d2f731da99c45082bfdde76e8cc3c61b2877a15f6`. Canonical Pierloom stays on #496. Opening or merging a release PR, canonical activation, and owner UAT are separate gates for this follow-on.
