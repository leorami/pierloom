# Applications focus after a successful report Retry

Codex COO-I · source qualification against `9eb3d606e363330b81c7b300685a8470713c50a8`.

An operator who retries an unavailable last-scan report can resume work in Applications after the read succeeds. Previously a successful retry removed the focused button, left the failure state on the evidence element, and could leave a stale retry in the valid-empty view. This is a focused follow-on to [PR #494](https://github.com/leorami/pierloom/pull/494) and covers the remaining reachable retry behavior in the inventory-recovery contribution [#474](https://github.com/leorami/pierloom/pull/474). The older PR remains open for separate disposition.

The successful read clears stale failure state and replaces the recovery region. If Retry still has focus, focus moves to the Applications heading. Focus elsewhere stays there. Valid-empty explains that the report recorded no inventory and keeps the single Review a connection action. Repeated failure preserves the previous recovery behavior. The header and Retry share the existing read-only endpoint, request coordination and stale-response fence. No route or application data is changed.

All 34 First Use Recovery, Frontend Truth, and Integrated Workspace browser tests passed. QA-I independently passed all three targeted Retry scenarios in Chromium. The focused Chromium regression reproduced the two lost-focus cases and stale failure marker on the accepted base. It verifies one stamped GET, no write or navigation, successful populated and valid-empty results, focus when the operator moves to the filter while waiting, and a visible heading target. Designer-I independently inspected both fixture captures. Both show a clear focus ring and an in-flow announcement. The compact empty state visibly retains the one connection-review action.

| Actual candidate page with synthetic reports | SHA-256 |
| --- | --- |
| Populated desktop light at 1365px | `1208261cde2e8e5d082cdc51f2f6fc2a29b49ec79506f02e20ea4f61e4f5c2cb` |
| Valid-empty compact dark at 320px | `b19e952f665d69147e72731fb45804c59ae3a7c840bab2c446b9039ccc6dae25` |

Candidate Status HTML SHA-256 `d7dafe8774d89c0f02e1dde1e3e8b5247b92a848e7c74258a1e2827144fb6be0`. Canonical Pierloom remains on the accepted conflict-focus revision. Review, merge, activation, and owner UAT for this follow-on are separate gates.

## Owner acceptance and source closeout

Leo approved and accepted the completed Retry plan. This binds to the independently verified source commit `ad65a510af726818ee5757263c0789414bc07294` and the populated, valid-empty, and keyboard recovery cases above. The source assignment is closed. **OWNER UAT PASS remains pending** because canonical Status still serves the preceding conflict-focus revision `9eb3d606e363330b81c7b300685a8470713c50a8` with a different HTML digest. Canonical health and the retained rollback were freshly checked. There is no Retry PR or coordination issue to close. The related #474 remains open for disposition after integration.

The delayed-response test caught both lost keyboard focus and stale failure state. Preserve the three-case regression for future report changes. Production or public release remains separately gated. Merge, activation, and source-matched live verification are required before the Retry owner UAT result can be recorded.
