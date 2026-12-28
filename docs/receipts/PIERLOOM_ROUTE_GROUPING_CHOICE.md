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

## Save recovery qualification

Follow-on to branch head `be1b7bafb5538d628c9e6e3fe612904a269c8268` on the same canonical base. A denied or interrupted save now shows an inline, announced warning beside the exact route. The visible grouping and last confirmed browser cache stay in place until the existing server endpoint acknowledges a change. The warning directs the operator to re-read before retrying. Focus stays on the route action and the UI sends no automatic retry. The server endpoint, request payload, authorization, and routing configuration are unchanged.

The Chromium regression reproduced silence for both HTTP 403 and transport failure before the fix. The final fixture checks one deliberate POST, intact unrelated preferences, no other writes, and an unobscured warning and keyboard focus at 1365px and 320px. The existing Copy checks also distinguish their own live status from grouping feedback. All 37 adjacent Chromium tests passed. QA-I independently passed Copy and both grouping regressions on the same Status digest. Designer-I inspected the two candidate states, and the compact warning was shortened to clear the fixed navigation. Fixture actions never reach the canonical API.

| Candidate failure capture | SHA-256 |
| --- | --- |
| Desktop light, 1365px, denied | `dba9c4b95128b16cef21123a1a39dda67f47517ecb151b17fe5edb8ecc686625` |
| Compact dark, 320px, transport interruption | `cf6b9ace03a2ee60abc58b15697e6fdc6c1d87232ee8f45b06c0e9a59beb6d71` |

Candidate Status SHA-256 `f55f9428df2d470aeb8b3bf3fdf005342663939f14bec0da81a7cc55359a0f22`. Canonical health returned HTTP 200 and live Status matched #496 at `19ba7c32845c7eff3c0daaa6a180a7f81eed5f47e5554c85e41a447b8efb14ba`. Rollback `dev-proxy-hold-496-78ba780` was present and stopped. Canonical application data and preferences were not exercised through writes.

The next assignment is release consideration of this exact dedicated-branch revision. Opening a release PR, merge, canonical activation, and owner UAT remain separate gates. Disposition the overlapping #475 contribution during integration review.

## Owner-rejected compact layout and correction

The owner rejected the compact dark visual at `2fe0f3b3195668385954d987652b20c55244834e`. The earlier warning-only check allowed the expanded toolbar to obscure route identity. That revision has no compact visual signoff. The corrected layout keeps search and shell navigation pinned while detail, view and sort controls scroll in flow. Config-file routes use quieter panels and controls, with 44 × 44 CSS-pixel action targets. Keyboard recovery keeps the exact route, focused action and complete warning visible together.

The new failure checks were red at 320px for obscured route identity and at 390px for a 32px-wide Promote target. All 37 adjacent Chromium tests passed on the correction. QA-I independently passed Copy and both grouping cases. Designer-I inspected both complete compact recovery frames and the chooser, and COO-I inspected the original captures. The 390px chooser and interrupted save were exercised with Chromium touch emulation. No physical-device or canonical candidate qualification was performed.

| Corrected fixture | SHA-256 |
| --- | --- |
| 320px dark, keyboard recovery | `eedfe5e0aff3478aba54e71bfbb5ab09305e28ca8651a3556f8ea471b32377e9` |
| 390px dark, emulated touch recovery | `e3c120a000ba8179f56d664c7392a4d0f8dca5d8cf6103dcebe1355a2caf6e15` |
| 390px dark, chooser | `b1fbbc261315bc0fe27a00e18fce71e12fc8a8399deb929277e0086ec38cbf0b` |
| 1365px light, desktop control | `6e1417161874d9894f8488b9bcf6dea87b1c2e7046ac1e0715b245d4a5d475d1` |

Candidate Status SHA-256 `813ecf63069e869db6e5d79a60bd2bd7adf8f5d1d016c49cfea19e14439fa2e8`. Canonical #496 remained healthy with HTTP 200 and its rollback container present and stopped. Any release review must target the corrected branch revision. Review the whole compact screen at 320px and 390px before declaring visual readiness.

## Canonical activation and private pilot gate

PR [#497](https://github.com/leorami/pierloom/pull/497) merged the owner-authorized head `6652e475d389df72804c290a4b33ba07b2e1115e` at `92f60ca01730b708a59ef66f2cd7e148bd8f22aa`. All 22 GitHub checks passed. The exact approved merge was applied through the repository's existing maintainer privilege while its ordinary approval requirement remained configured.

The single canonical proxy serves Status SHA-256 `813ecf63069e869db6e5d79a60bd2bd7adf8f5d1d016c49cfea19e14439fa2e8`. Signed-in desktop verification matched the displayed route to the real report, confirmed the keyboard chooser and restored exact focus, and exercised denied-save recovery with one browser-intercepted request and no canonical writes. Health and anonymous access checks passed. The configuration API and Dashboard were preserved. The immediate rollback `dev-proxy-hold-497-92f60ca` is retained and stopped.

Physical-phone verification is open. The current Mac-local endpoint has no verified phone access path. The private three-developer pilot is scoped and ready to schedule after that gate and identification of the intended participants. Each developer uses their own authorized workspace and finds a route worth investigating, describes the evidence, and chooses a next step without coaching. Record task completion and repeatable friction in private notes. Fix the first repeatable blocker before proposing wider rollout. Wider rollout and owner UAT remain pending.
