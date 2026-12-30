<div align="center">
  <img src="docs/brand/pierloom-mark.svg" width="104" height="104" alt="Pierloom logo" />

  # pierloom

  **One domain. Many apps.**

  Build locally. Share globally.

  [MIT License](LICENSE) · [Documentation](docs/DOCUMENTATION_INDEX.md) · [Current capabilities](docs/CURRENT_OPERATIONAL_STATE.md)
</div>

Your apps already run. Getting to them should be the easy part.

Pierloom (formerly Dev Tunnel Proxy) brings local applications together behind a shared reverse proxy and an optional ngrok tunnel. Give each app its own route on one domain, see what is reachable, and share deliberately selected work without creating a separate tunnel for every app.

```text
                        your-domain.example
                                 │
                              pierloom
                 ┌───────────────┼───────────────┐
              /studio/         /demo/          /api/
              local app       local app      local service
```

Illustrative routes only; no actual public endpoints or access grants.

## What you can do

- **Connect your apps.** Compose per-app nginx route snippets into a shared proxy, with overrides and conflict diagnostics.
- **Share intentionally.** Use a configured ngrok tunnel to reach routes you intend to expose. Private applications need their own appropriate access controls.
- **Navigate Pierloom.** Use Apps, Health, Reports and Settings. Choose + in Apps to connect an application. Old Routes bookmarks return to Apps.
- **Understand your workspace.** Inspect routes, upstream observations and historical health reports in the authenticated management experience.
- **Ask Calliope.** Investigate known apps and documented configuration without treating suggestions as permission to change infrastructure.

## Current secure-mode guidance

<!-- calliope:current:start -->

Pierloom (formerly Dev Tunnel Proxy) connects local apps through a shared reverse proxy and an approved tunnel. Status groups known apps from the route scan; technical endpoints sit under their application or Infrastructure. Health, Reports, and Calliope stay in the authenticated management experience.

Calliope checks routes when you ask and names each failure's cause with its evidence. She can propose three reviewed fixes: regenerate routes, reload nginx, or the Next.js redirect repair. Nothing changes until you press **Approve fix**.

She never starts, restarts, or edits your other projects. The local model is off by default and needs per-turn consent. Details: [route diagnosis](docs/CALLIOPE_ROUTE_DOCTOR.md).

<!-- calliope:current:end -->

## Getting started

Pierloom is undergoing a staged release and identity transition. A guided installation experience is planned, not a released one-command installer. The default branch and the latest qualified candidate are not necessarily the same revision.

1. Read the [current operational state](docs/CURRENT_OPERATIONAL_STATE.md) and [configuration guide](docs/CONFIGURATION.md), including their secure-mode and historical distinctions.
2. Review the [architecture](docs/ARCHITECTURE.md), supported runtime requirements in [AGENTS.md](AGENTS.md), and [.env.example](.env.example). Keep secrets local. Do not expose management or application routes without appropriate access controls.
3. Use the reviewed installation or migration procedure for your exact release. Existing deployments must not be replaced by a fresh default Compose launch. Verify local access before configuring deliberate external ingress.

Existing integrations retain their identifiers during the rebrand, including the `devproxy` network, `/devproxy/api` management namespace, container identities and environment settings. The name change is not a runtime migration.

## Explore the project

| Start here | What it covers |
| --- | --- |
| [User guide](docs/USER_GUIDE.md) | Existing workflows and historical context |
| [Configuration](docs/CONFIGURATION.md) | Route composition and configuration |
| [Architecture](docs/ARCHITECTURE.md) | Proxy, API and tunnel responsibilities |
| [Calliope](docs/CALLIOPE_ASSISTANT.md) | Assistance and secure-mode limits |
| [Tests and quality](docs/TESTING_SECURITY_AND_QUALITY.md) | Verification and release evidence |
| [Documentation index](docs/DOCUMENTATION_INDEX.md) | Source references and engineering records |

## Where we're going

A simpler path from local work to a shared, understandable workspace: clearer onboarding, application-first navigation, deliberate sharing, and useful diagnostics. These are product directions, not promises of already deployed features.

## Open source

The existing source remains under the [MIT license](LICENSE). Ideas, reproducible bug reports and thoughtful contributions are welcome. Please do not include credentials, private domains, logs or application data in public reports.

Toolbar and navigation use [Solar Bold Duotone icons by 480 Design](https://www.figma.com/community/file/1166831539721848736) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Pierloom bundles the SVG symbols locally and applies its own theme colors.

**Historical reference:** The previous README and older setup/repair examples remain in repository history. They are not current secure-mode authority. Follow reviewed release documentation rather than replaying historical commands.
