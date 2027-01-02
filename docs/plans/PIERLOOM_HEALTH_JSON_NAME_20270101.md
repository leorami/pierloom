# Pierloom Health JSON disclosure names

**Assignment:** PIERLOOM-HEALTH-JSON-NAME-20270101
**Role:** COO-I executing as primary; Designer-I already specified this copy; QA-I consulted read-only
**Base:** `cto/pierloom-saved-routes-json-20270101` `24158a7f5b701fee673a43c397d62da8bf1c6a61`

## Outcome

The owner focusing a Health JSON disclosure hears the title only: Saved Status JSON or Saved Routes JSON. The historical description stays visible.

## Why now

Live keyboard focus concatenated the title and description. Designer-I required the title as the accessible name after Saved Routes JSON shipped.

## Acceptance

- Each JSON `summary` uses `aria-labelledby` the title and `aria-describedby` the description
- Visible titles and descriptions are unchanged
- Scan freshness and snapshot freshness are unchanged
- 390px summaries stay at least 44px
- Closed `>` / open `v` stay CSS `::after`
- Canonical app remains `http://127.0.0.1:8080`
- Owner checkout stays untouched
- Live overlay icon-border CSS is preserved

## Non-goals

- Changing JSON titles
- Merge or deploy
- Starting scans or the notifications bridge

## Stop

Stop after this one Health accessibility outcome.
