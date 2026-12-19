---
name: widget-contract
description: Define and validate ReactEdge widget capabilities, public JSON contracts and runtime configuration against the widget’s schemas.
---

# Widget contracts

## Behavioural contract

- Read `capability.json` before editing specs. Define the promised behaviour there before implementing changes.
- Write the `description` as a short summary of what visitors or integrators can do. Keep it accurate across themes, layouts and sample data. Name an integration only when it defines the feature, as in Google Reviews.
- Write each `useCases` entry as a unique, self-contained sentence on one line. Name the feature, any relevant condition and the observable outcome for the visitor or host.
- Keep functional requirements and acceptance criteria consistent across themes. Make accessibility and responsive behaviour explicit. Leave theme names, sample industries, fixture filenames, exact widths, CSS and provider internals out of the use cases.
- Pair each use case with exactly one identically titled Playwright test under `tests/`. Give distinct outcomes their own use case and test. Hooks and helpers need no entries. Update both files together and check for behaviours missing from both.

## Configuration and schemas

Keep widget configuration and schemas in `src/bootstrap/config/`. Each widget must contain `public/default.json` and `public/reactedge-runtime.json`.

| Input | Existing template validation |
| --- | --- |
| `public/default.json` | `ConfigSchema.ts` exports the Zod schema `WidgetConfigSchema` and its parser `parseConfig`. |
| `public/reactedge-runtime.json` | Runtime and runtime-shadow widgets use `ConfigSchemaRuntime.ts` with `SchemaRuntimeConfig` and `parseRuntimeConfig`. |

Read the consuming widget’s contract and runtime schema. Match the names in `integration.requires` to the entries in `integrations` and check the fields the widget reads. Use the service’s documented URL or existing runtime default when available.

## Validation

- Confirm both files parse as JSON, conform to their applicable schemas and agree with the widget implementation.
- Follow the templates’ `Config.ts` boundary. Treat the contract and runtime configuration as untrusted input. In `readWidgetConfig`, parse the applicable inputs before resolving and freezing the configuration exposed to React.
- The MCP `validate_contract` operation accepts `widget` and `contract` and checks the contract with `WidgetConfigSchema.safeParse`. Schema failures report issue paths and messages. A schema lookup error means the check could not run.
