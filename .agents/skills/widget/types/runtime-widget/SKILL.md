---
name: runtime-widget
description: Create, convert, or maintain a ReactEdge runtime widget without Shadow DOM. Declare dependencies in the widget contract and consume host runtime integrations directly, including when replacing a development proxy.
---

# Runtime widget

Use the `runtime` variant for widgets that need host integrations without Shadow DOM. For Shadow DOM, follow [runtime-shadow-widget](../runtime-shadow-widget/SKILL.md).

## Declare and consume dependencies

1. For a new widget, follow [scaffold](../../scaffold/SKILL.md) with the `runtime` variant. When converting a standard widget, replace `api/widget.tsx` with `api/runtime-widget.tsx` and pass the fourth `mount` argument, `runtime`, through bootstrap to configuration resolution.
2. Identify the integration name and public fields from the host and service configuration. Declare every required dependency by its exact name in `public/default.json` under `integration.requires`. Update `src/bootstrap/config/ConfigSchema.ts` to validate the declaration. Preserve other required names.
3. Supply the corresponding values under `integrations.<name>` in `public/reactedge-runtime.json` for local development. The deployed host must provide the same fields. Validate them in `ConfigSchemaRuntime.ts`. Follow the [contract](../../contract/SKILL.md) to parse both inputs in `Config.ts` and expose only the typed values the widget consumes.
4. Pass the resolved values to the client or component. For APIs, build requests from the configured service URL and documented routes. **Do not introduce a Vite proxy, a forwarding endpoint, or a hard-coded fallback to reach the dependency.** If the host lacks a required integration, report the missing configuration and handle it before issuing requests. Keep credentials and provider verification [server-side](../../common/SKILL.md#secrets).

## Examples

| Widget | Contract `integration.requires` | Runtime value consumed |
| --- | --- | --- |
| Intent Discovery (`widgets/intentdiscovery`) | `["magentoGraphql", "intentApi"]` | The intent client uses `integrations.intentApi.baseUrl`. |
| Contact Us (`widgets/contactus`) | `["cloudflare"]` | Turnstile uses the public `integrations.cloudflare.siteKey`. |

When converting Website Quote (`widgets/websitequote`), confirm the quote service integration name and URL with the host. Declare that dependency and use its configured URL in `src/services/projects.ts`. Remove the corresponding `/websitequote/quotes` proxy from `vite.dev.config.ts` once the client uses runtime configuration.

## Verify

Validate the [contract](../../contract/SKILL.md#validation) and [widget structure](../../common/SKILL.md#widget-structure). With proxies disabled, change the runtime URL or public key and verify the client uses the new value. Test missing and invalid configuration and confirm no request falls back to a local route.
