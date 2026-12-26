# Pierloom compact Dashboard actions

December 26, 2026 · Codex COO-I review of [draft PR #493](https://github.com/leorami/pierloom/pull/493).

**Disposition: source qualified in Chromium fixtures.** The accepted base is `bbafc01892c44fc507fbe5703a5b1ba9ecda8762`. The reviewed draft began at `e32e01ded62abcb488d816f18e084bc2faa70cd6`, a direct descendant that changed only Dashboard CSS. The working correction preserves the 32px contextual and 36px primary desktop scale and uses 44px for Dashboard actions when the viewport is at most 899px or any available pointer is coarse. The width-based reflow and phone text-input sizing remain in the existing rules. See the [component sizing canon](../design/COMPONENT_SIZES.md).

Designer-I and CTO-I identified a 32px inline override on the revealed Results action and a cascade conflict that made the desktop Review action 32px. The new regression also reproduced a compact dialog Close control shrinking to 23.11px wide. The corrections put Results sizing back under the shared rule, give the dialog primary action the 36px/44px rule, and reserve the full Close target. QA-I confirmed the original draft had 20 successful hosted checks and that its sizing suite lacked a wide coarse-pointer case.

## Verification

- The regression failed all five subcases on the original draft and passed after correction. It opens the actual Connect dialog, checks the primary and Close targets, closes by touch or Escape, checks keyboard focus return, and reveals the Results action through an intercepted read-only route check. The synthetic audit is the sole POST, and install remains disabled.
- The local component sizing, route review, Connect contrast, and connection visibility browser suites passed 16 tests. Chromium 148 compared the accepted base, original draft, and corrected Dashboard across 54 layout scenarios. The final 18 covered 320px, 390px, 899px, 900px, 1100px, 1280px, and 1366px, including both themes and mouse or touch as applicable. No horizontal clipping was observed. A separate mixed-input emulation reported a fine primary pointer and both fine and coarse available pointers, and yielded a 44px Theme action at 1100px.
- The captures were made from the actual candidate Dashboard source with responses intercepted and synthetic data only. CTO-I visually inspected the desktop, wide touch, and compact layouts. The Dashboard SHA-256 is `541825dfc05b95f7257e82ff714b42c807efab5a6b15f1b048a4a464e86ba018`.

| Fixture capture | SHA-256 |
| --- | --- |
| Desktop light, 1280 × 800 | `4949cc5bddd93be9e41f2db39742a3bd65577623bad67cd65fcdf20f52e8aaca` |
| Wide touch dark, 1100 × 760 | `2eff6860bfdf147e0decf2b63f6fca39b39ffe860b36a3060479bd1cb54c4b2e` |
| Compact light, 320 × 640 | `f6aa1d73422a5b515b45ac1be6fa64f7162a0163fe7fbe4fc34777e75fdb25f1` |

The owner checkout and canonical app were preserved. Input testing used emulation. The PR remains draft, and physical-device testing, canonical activation, and owner UAT remain outside this qualification. The next action is review of the corrected PR head and its hosted checks.
