---
name: config
description: Use when creating or updating ReactEdge widget configuration in Config.ts, including contract-only SSR and npm previews, browser runtime resolution and shared React view types.
---

# Widget configuration

Keep configuration resolution in `src/bootstrap/config/Config.ts`. Follow [contract](../contract/SKILL.md) for the public JSON files and schemas. Use `widgets/websitequote/src/bootstrap/` as the reference for the two entry points.

## Configuration simplicity

Preserve the validated public contract structure wherever possible.

- Use schema-inferred configuration types.
- Apply defaults and normalisation at schema level where appropriate.
- Preserve the structure and naming of runtime integrations.
- Avoid flattening, renaming or duplicating properties without a functional requirement.
- Introduce custom resolution logic only when the component requires derived values or genuine transformations.
- Share contract-derived transformations between preview and browser configuration.

## Preview

In `view/WidgetView.tsx`, call `readPreviewConfig(contract)` and pass the result to the shared React component. Both [SSR and npm preview](../ssr/SKILL.md) must render from the public contract alone.

```ts
export function readPreviewConfig(rawContract: unknown): PreviewWidgetConfig {
    return Object.freeze(parseConfig(rawContract));
}
```

Validate the full contract, including any required integration declarations. Omit runtime values entirely. Keep service calls out of preview rendering and guard browser actions that need a service.

## Browser

Call `readWidgetConfig` from the browser wrapper. Validate the contract and, for runtime and runtime-shadow widgets, parse the host runtime with `parseRuntimeConfig`. Resolve only the fields the widget consumes and freeze the result. Preserve activity logging and rethrow validation errors. A missing required integration must fail browser configuration even when the preview works.

For widgets without runtime dependencies, use the same frozen result shape for both paths and preserve the existing browser signature.

## Shared view types

When the browser adds fields, use WebsiteQuote’s union pattern in `Config.ts`. The flattened `quoteApiBaseUrl` field is specific to WebsiteQuote. Preserve each widget’s integration structure unless its component requires a different shape.

```ts
type PreviewWidgetConfig = Readonly<WidgetConfig & {quoteApiBaseUrl?: never}>;
export type ResolvedWidgetConfig = Readonly<WidgetConfig & {quoteApiBaseUrl: string}>;
export type WidgetViewConfig = PreviewWidgetConfig | ResolvedWidgetConfig;
```

Use `WidgetViewConfig` for the shared component and keep required runtime fields mandatory in `ResolvedWidgetConfig`. Preserve existing public exports and mount signatures.

## Verification

- Check that both readers reject invalid contracts and return frozen objects for valid inputs.
- Render SSR and npm preview without runtime data. Assert representative content and the absence of runtime-only fields in the preview config.
- For runtime widgets, verify that browser resolution rejects missing or invalid required integrations and exposes only the expected normalized fields. See `widgets/websitequote/tests/quote.test.ts`.
