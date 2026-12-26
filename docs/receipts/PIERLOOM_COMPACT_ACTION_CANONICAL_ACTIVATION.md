# Pierloom compact Dashboard actions · canonical activation

December 26, 2026 · Codex COO-I · **Merged and active on canonical Pierloom. Engineering qualification complete for desktop and emulated touch. Owner explicitly accepted the scoped revision. OWNER UAT PASS is held for physical-touch evidence.**

The owner authorized merge of [PR #493](https://github.com/leorami/pierloom/pull/493) at `95970e6ab3cd37ea4eee02d8f95b58caab027795` and activation on the existing canonical application. GitHub merged it as `f1e493f246d148b2c88ee1da4e7745d95c3c7f7a`. The merge and reviewed head have identical tree `569aada4e1ed3881ee7a0d4b6e01ed09a2a7927a`. All 22 [hosted checks](https://github.com/leorami/pierloom/actions/runs/52013663021) passed on the reviewed tree. See the [source qualification](PIERLOOM_COMPACT_ACTION_QUALIFICATION.md) and [sizing canon](../design/COMPONENT_SIZES.md).

- The canonical proxy serves the merged Dashboard SHA-256 `541825dfc05b95f7257e82ff714b42c807efab5a6b15f1b048a4a464e86ba018` through the normal signed-in route. The outgoing Dashboard matched the accepted preimage `bbafc01892c44fc507fbe5703a5b1ba9ecda8762`, SHA-256 `bd8ad61cbbecb0822b2e20b61e880c864e08753d093153e386dd2faf4ce60186`.
- The single running proxy uses the existing image, configuration, loopback bindings and route data. Only the mounted Dashboard snapshot changed. The API instance, sidecar hash, served Status assets, and other running container IDs were preserved. Nginx validation passed. Sign-in and public health returned 200, anonymous Dashboard and Status redirected, and the notification API retained 200 health and 401 anonymous access.
- On the live desktop Dashboard at 1280px, Theme measured 32px and New route and Review measured 36px. The Close target measured 32 × 32px. Enter opened the Connect dialog. Escape closed it and returned focus to New route. At 1100px and 320px with Chromium touch emulation, those actions and both dimensions of Close measured 44px. Taps opened and closed the dialog, no horizontal overflow was observed, Install remained disabled and the interaction made zero writes. Captures of all three states were reviewed and retained privately.
- A physical phone was paired, but the canonical URL is Mac loopback and this session lacked an existing authorized physical-browser path to it. No physical touch pass was recorded. No new listener, tunnel access, or device configuration was needed for the completed checks.

## Rollback custody

The first switch encountered a transient startup connection reset and returned to the original proxy. A subsequent signed-in preflight independently verified the original Dashboard bytes and access before retry. With bounded retries for transient startup failures and two consecutive successful health observations, the corrected activation reached health in approximately 1.4 seconds. The immediate prior proxy remains stopped with its original read-only mount. The private custody record stores both identities, preimage bytes, hashes, and the exact inverse sequence. Existing historical rollback assets and owner checkout were preserved.

## Owner decision and closeout

Leo explicitly approved and accepted the completed compact-control plan. Acceptance binds to the exact reviewed tree and active merge recorded above, covering the Dashboard sizing, reachable Connect controls and tested keyboard and touch-emulation behavior. Fresh host checks reconfirmed the same Dashboard digest, healthy endpoint and retained immediate inverse. The source and activation assignment is closed. Record owner acceptance received and **OWNER UAT PASS held** for the open physical-device check. There is no dedicated coordination issue to close. PR #493 is merged.

The exact-byte preflight and retained inverse made the first startup reset recoverable without touching the API. The next activation should budget for transient connection resets and require consecutive health observations. Confirm an authorized hardware-browser path before a plan relies on physical touch. Carry that evidence gap forward without reopening the sizing scope.

Further deployment, public release and additional merges require separate authorization.
