# Exact route identity in Config files

Codex COO-I · source qualification against `9eb3d606e363330b81c7b300685a8470713c50a8`.

In Applications → Sort and group → Config files, route cards now show and copy the exact recorded path. Operators can distinguish the root route and slash variants when comparing configuration or sharing a diagnostic path. This implements the reachable portion of [Designer-I PR #464](https://github.com/leorami/pierloom/pull/464) at `2bbf14a80a087f803bd55786b2e1b8ce9cc437ba`. That earlier contribution remains open pending integration disposition.

Copy uses the existing browser clipboard interface only on deliberate activation. Feedback is scoped to the card; success follows a resolved write. Denied or unavailable access exposes the unmodified path in a keyboard-selectable read-only field. If another activation arrives while a write is pending, the same card accepts only the original request. The sticky toolbar and bottom navigation leave the focused fallback visible. The accessible name stays “Copy route path” and the path is the control’s description, preserving its identity even when the route is named `/diagnose`. Existing grouping, notification, and Diagnose actions remain in place.

The test failed on the accepted base because the root path had no exact visible identity. The corrected page passed 34 browser tests across Integrated Workspace, First Use Recovery, and Frontend Truth. Focused coverage verifies `/`, `/api`, `/api/`, `/diagnose`, and a long unbroken segment, actual keyboard actions, pending duplicate handling, denied/missing Clipboard API, unclipped focus, and zero non-GET or external requests. Intercepted clipboard calls proved the exact argument without writing the owner clipboard. Codex Design and QA reviewed the actual entry and caught desktop stylesheet scope and compact focus issues during qualification.

| Actual candidate with synthetic routes | SHA-256 |
| --- | --- |
| Desktop successful copy | `4dd38c9ec3a845a174048f03842634a5f9be54dff0884c69d29d0c643af577e0` |
| 320px denial and keyboard-selectable fallback | `96f0a9db3acf551e49d5594fdac5d555fda36bf37ad8fc5be6a4c6ff5e5d87d2` |

Status source SHA-256 `5e7eb903df768560b9ba327c3485fe616db58a739155f0b31cd7234ad0eaae43`. Canonical Pierloom remains on PR #494. Review, merge, canonical activation, physical browser Clipboard permission, and owner UAT remain separate from this qualification.
