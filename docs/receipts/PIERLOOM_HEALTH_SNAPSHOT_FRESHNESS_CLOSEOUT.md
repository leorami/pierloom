# Pierloom Health snapshot freshness closeout

**Date:** 2027-01-01
**Role:** COO-I
**Accepted product:** `186be4c98e1a9e9ff9f355a76116ae30a01c144a`
**Accepted receipt before closeout:** `8770fc05825f1a2415770f1937a43ec68c3d2ca6`
**Branch:** `cto/pierloom-health-snapshot-freshness-20270101`

## Acceptance binding

The owner accepted “the completed plan” on 2027-01-01. The last completed plan presented for review was Health snapshot freshness: a saved status document older than 15 minutes is marked Older snapshot, and the JSON disclosure is titled Saved Status JSON.

OWNER UAT PASS is recorded only for product `186be4c98e1a9e9ff9f355a76116ae30a01c144a`.

Reports busy-retry and earlier stacked workspace changes remain DEVELOPMENT ACCEPTED. They are live as ancestors or sibling activations. They are not OWNER UAT PASS.

A later live overlay CSS change (Health evidence-role-icon `border:0`, Apps icon-badge borders removed at 2027-01-01 13:27) is not part of this accepted revision. It was left in place on the canonical overlay and is not owner-accepted here.

## Gates

| Gate | Result |
| --- | --- |
| Engineering | PASS. Focused tests 20/20 on product `186be4c98e1a9e9ff9f355a76116ae30a01c144a`. |
| Design | PASS for accepted copy: Freshness row uses Older snapshot / Recent snapshot / Unknown; uncolored text; closed `>` / open `v` unchanged. JSON title is Saved Status JSON, the frozen acceptance copy. |
| QA | PASS. Live 1100px and 390px Health show Older snapshot for `2026-01-07T23:21:31.927Z`, Older scan unchanged, Saved Status JSON present, no Latest Status JSON, no horizontal overflow. |
| Security | PASS. Unauthenticated `/status/health.html` still redirects to login. Historical times still use `generatedAt`, not the browser clock. Future stamps stay Unknown. |
| Accessibility | PASS for this outcome: freshness is labeled text, 390px row is reachable by scrolling, JSON summary remains 44px and keyboard-operable with a visible focus outline. Native screen reader was not used. |
| Canonical runtime | PASS. One Compose project `dev-proxy` on `http://127.0.0.1:8080`, `health.json` ok. Product source SHA-256 `c49a7ecb7517488f400d299f9a999d14cd10493d24f995f3c7fb47f6ad177024`. Live overlay currently `5202e42f3439b74e1066e30e019c34fe40ebcca937e4ee59b55bda15c9683dba` because of the later icon-border CSS only. |
| Owner UAT | PASS for the Health snapshot-freshness revision only. |

Physical phone was not used. Playwright 390px was used.

## Retrospective

What worked: the scan card already had the 15-minute rule; copying that comparator onto the snapshot card closed the honesty gap without regenerating reports or starting scans.

What we learned: a title of Latest on a saved JSON disclosure is treated as a freshness claim. Designer-I and QA-I reviewed the pre-change page, so their matrices had to be replayed against the product commit rather than treated as live UAT.

What remains: Latest Routes JSON still names a 2026-12-23 scan Latest. Reports busy-retry still awaits owner review. Merge and deploy remain separate gates.

## Outstanding pull requests

- PR 501 remains open. It is a stale roadmap note against the previous `main` tip.
- Older Designer-I and Experience PRs remain open. They target earlier bases and were not merged.
- No GitHub issue was opened for this Health outcome, so none was closed.
- No in-flight Engineer-I assignment was active.

## Separate release gates

Merge, main fast-forward, external publication, production deploy, new spending, and destructive operations are not authorized by this acceptance.
