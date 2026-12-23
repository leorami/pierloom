# Calliope self-sufficiency: live proof

**Date:** 2026-12-23
**Live revisions during the proof:** API `5613a6e8251680632de50f2ea54acdd5e886e426`, static pages `a166e81410a9f8e425975c7925e4b2eb97c6155b`
**Pull requests:** [#483](https://github.com/leorami/pierloom/pull/483) (abilities), [#484](https://github.com/leorami/pierloom/pull/484) (duplicate conflict button)

Every step below was done in the Calliope drawer on the running proxy. Authority is per fix: nothing changes until the owner approves that one fix.

## What she did

| Asked | Result |
| --- | --- |
| "why is iwish failing?" | Ran a fresh scan. `/iwish/` answered 503: `iwish-web` does not resolve on the proxy network (`ENOTFOUND`). |
| "check my routes" | 27 routes. Needs attention: `mxtk` (port 2000 refused), `iwish`, `airluum` (the name `app` is shared by three containers), `wayfind` and `lyra` (names not found), `constitution` (reaches `encast-web-1`). |

She only reports routes that belong to other projects. She does not start or change them.

## Full loop on a test route

A temporary `apps/pierloom-selftest.conf` gave her a fault she was allowed to fix. The file was removed afterwards.

1. She proposed regenerating the routes, with the exact change and the undo on one card.
2. The owner delegated that one approval for the test route. The route answered 200 and she saved the lesson `NOT_LOADED|-|regenerate-routes`.
3. Undo restored the previous bundle exactly. The test route answered 404 again.
4. Asked again, she recognized the fault from the saved lesson and had the same fix ready. It was not approved.

## What the proof found

She said "Done" after a route regeneration without testing the changed paths, and Undo said only "Routes regenerated". She now tests each changed path after both, says what each one answers, and saves a lesson only when the proxy really serves them.

## Limits

- An approval ticket lasts five minutes. An expired one is refused and changes nothing.
- She cannot start another project's containers or change its application code.
