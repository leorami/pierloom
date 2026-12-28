# Applications report Retry · canonical activation

December 27, 2026 UTC · Codex COO-I · **Merged, active, and keyboard-verified on canonical Pierloom. OWNER UAT PASS.**

[PR #495](https://github.com/leorami/pierloom/pull/495) merged the authorized head `ab387aa485dfcc54b92bb15641957f7a1a24d510` as `91e8ce9fd21d5b4066b461e75638d23372b93aaa`. The two commits share tree `2b54b62fae2a9502b9e5b3277a7e18ba37684cea`. All 22 [hosted checks](https://github.com/leorami/pierloom/actions/runs/52079556073) passed. See the [source qualification and owner acceptance](PIERLOOM_APPLICATIONS_RETRY_FOCUS.md).

- **Source and availability.** Authenticated canonical Status serves the approved HTML SHA-256 `d7dafe8774d89c0f02e1dde1e3e8b5247b92a848e7c74258a1e2827144fb6be0`. The outgoing bytes matched the exact preceding Status SHA-256 `e413afbb8122d848c81697d7e5b7144dbaa9ea6badbaf5fcfde7898fabaad44e`. Only Status HTML differed in the replacement read-only Status snapshot. The Dashboard, notification sidecar, API container, and other running container identities were conserved.
- **Desktop, 1365px.** On the served revision, a browser-only initial 503 exposed Retry. Enter sent the actual canonical report GET. Success removed the failed-read state and Retry, restored focus to the visible Applications heading, and stayed on the same page.
- **Compact, 320px.** Browser-only responses exercised a repeat 503 and a valid empty report. Failure kept focus on Retry. Success moved focus to the unobscured Applications heading, cleared stale failure state, and left exactly one Review a connection action. Both browser journeys made zero product writes. Private reviewed focus captures have hashes `c880b0a380f26742c0132b7880e3f81c070bac3c01f00f11bb2854b486da7502` and `432ffd4758c81947909f972f475a64efa27a9612dff855e71914c73a108d4abd`.
- **Rollback and safeguards.** Two consecutive health baselines passed with paced verification, including authenticated entry, anonymous redirects, public health, and notification denial. Nginx validation passed. The immediate prior proxy is retained stopped with its original read-only Status mount, verified preimage, and private inverse record. Earlier rollback assets and the owner's working tree were preserved.

## Owner acceptance and closeout

Leo accepted Retry on canonical Pierloom. **OWNER UAT PASS** applies to merge `91e8ce9fd21d5b4066b461e75638d23372b93aaa` and the verified Status bytes above. The fresh signed-in checks repeated desktop real report recovery and the compact failure and valid-empty cases. Both passed, with visible focus and zero product writes. Service health returned 200 and the immediate rollback proxy remained stopped and available.

PR #495 is merged and the assignment is closed. This acceptance covers the scoped Retry behavior. The Config files path contribution has its own independent release scope.
