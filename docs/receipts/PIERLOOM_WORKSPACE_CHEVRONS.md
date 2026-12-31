# Pierloom workspace disclosure chevrons

**Lifecycle:** DEVELOPMENT ACCEPTED. Owner review pending. Not OWNER UAT PASS.

## Outcome

Workspace disclosures now point right when closed and down when open.

## Source

- Base: `cto/pierloom-landing-settings-20261230` `be2e0820948f7c7beebe4839a7f58e8ed7c44c35`
- Branch: `cto/pierloom-workspace-chevrons-20261230`
- Commit: `36bc5155a5a1a0e708a7be804a65f811f084681e`
- Worktree: `/private/tmp/pierloom-workspace-chevrons-20261230`
- Owner checkout was not edited.

## Change

- `status/workspace-surfaces.css`: Apps Technical details and the Studio menu rotate the expand mark to a right chevron when closed. Health JSON panels, Reports cleanup, and the Calliope consent note use `>` closed and `v` open.
- Workspace pages load `workspace-surfaces.css?v=6`.
- `tests/security/pierloom-workspace-chevrons.test.cjs` covers the new grammar and cache query.

## Tests

```
node --test tests/security/pierloom-workspace-chevrons.test.cjs tests/security/v216-release-lanes.test.cjs tests/security/pierloom-landing-settings.test.cjs tests/security/v231-workspace-package.test.cjs
```

20 passed, 0 failed.

## Canonical activation

- Preimages: `/Users/leorami/Library/Application Support/devproxy-rc2-durable/activation-receipt-workspace-chevrons-20261230/`
- Live Apps Technical details closed transform is a right chevron; open is a down chevron
- Live Studio closed is a right chevron; open is a down chevron
- Live Health JSON and Reports cleanup computed `>` closed and `v` open
- `http://127.0.0.1:8080/health.json` remained `{"status":"ok"}`
- Evidence: `/tmp/pierloom-inspect-20261230/workspace-chevrons-verify.json`

## Rollback

Restore the CSS, four status HTML preimages, and dashboard index preimage from the activation receipt.

## Risks

- Tabs that cached `workspace-surfaces.css?v=5` keep the previous markers until reload.
- Nested Apps route-count badges still use a separate triangle control.

## Owner review

Development accepted. Owner review pending. Do not record OWNER UAT PASS without the owner's actual approval.
