# REL-04 activation

**Date:** 2026-12-23
**Activated revision:** `c8ee300e8fa7c69748170a844060e24c958bdf6a` (`main`, merge of [#472](https://github.com/leorami/pierloom/pull/472))
**Authority:** owner approval of UAT and plan, with instructions to commit, merge and close the plan.

This supersedes "Not activated" and "REL-03 remains the running product" in [PIERLOOM_REL04_INTELLIGENT_RECOVERY.md](PIERLOOM_REL04_INTELLIGENT_RECOVERY.md).

## Running state

| Item | Value |
| --- | --- |
| Proxy | `66b37725c2a6ee7e8efba055f47756a504a76dcf95b25b3e9ef3a2eafe1f7a7d`, name `dev-proxy` |
| Image | unchanged, `sha256:9b2ae98f11d8fee29d1f62e7eb08b0a3f2a43cae081b081fb48740154636f0b1` |
| Network and ports | unchanged: `devproxy` `172.18.0.3`, alias `proxy`, loopback 8080 and 443 |
| Dashboard and status | read-only snapshot `rel04-c8ee300e8fa7c69748170a844060e24c958bdf6a` |
| Repository mounts | now under `~/Development/pierloom` |
| Config API | not replaced |

## Checks

- Hosted checks on the merged tree: 39 of 39 passed on `295da8e80be52b84d3b70def46e47ef74d7f704b`, which has the same tree as `c8ee300`.
- Snapshot on disk and files read inside the container: 46 of 46 match git.
- Nine proxied routes returned the same status codes before and after the switch.
- Signed out, the dashboard and status paths return 302 on 8080, 443 and the public URL.
- Not checked live: any signed-in page. No login was performed.

## Rollback to REL-03

The previous proxy is stopped and kept as `dev-proxy-rel03-hold-b13e9689fb41`.

```bash
docker stop dev-proxy
docker rename dev-proxy dev-proxy-rel04-failed
docker rename dev-proxy-rel03-hold-b13e9689fb41 dev-proxy
docker start dev-proxy
```

Its mounts use the old folder path, so the `~/Development/dev-tunnel-proxy` link must exist when you run this.

## Folder rename

The checkout was renamed to `pierloom`. `~/Development/dev-tunnel-proxy` is a link to it. The config API container, the ngrok container, the stopped rollback containers and the notifications LaunchAgent still refer to the old path. Keep the link until those are recreated.

## Known limits

- The login page is served by the config API, which is an older build, so it still shows the previous product name.
- The `/airluum` route targets the network name `app`, which more than one container answers to. The previous proxy logged the same upstream errors.
- A route check reports what it observed. It cannot repair a route.
