---
name: widget-scaffold
description: Scaffold ReactEdge widgets through MCP and validate their template structure, entry points and public contracts.
---

# Widget scaffold

## Create a widget

1. Use `packages/widget-template/` as the canonical widget template.
2. Discover the ReactEdge MCP widget creation operation and its schema. Use that operation to generate the requested widget variant.
3. Validate the generated widget with the MCP widget structure validator. Resolve structural failures before adapting the scaffold.

## Widget structure

- Each widget must contain `public/default.json` and `public/reactedge-runtime.json`. Both files must parse as valid JSON, conform to the applicable widget and runtime schemas, and agree with the implementation.
- Use `api/package.ts` as the package export entry point. Keep exactly one variant entry point according to the template, either `api/widget.tsx`, `api/runtime-widget.tsx` or `api/runtime-shadow-widget.tsx`. Preserve the existing variant filename and public API.
- Keep widget configuration and schemas in `src/bootstrap/config/`.
- All widget variants, including `runtime-shadow`, must implement SSR under `src/bootstrap/ssr/`. The file `src/bootstrap/ssr/render.tsx` must export `renderHtml` with positional parameters in the order `(config, runtime, bootstrap)`. Omit unused trailing parameters and preserve the order of those retained.
- Keep `Widget.tsx` and `WidgetView.tsx` in `src/bootstrap/view/` when present. The former exposes the widget's React mounting and component API for npm packages. The latter renders the static view.
- Keep other startup and host integration code under `src/bootstrap/`.
- Remove empty directories left by scaffolding or refactors, such as an unused `src/services/magento/`.

## Validate changes

Validate the widget structure with the MCP widget validator after adapting the widget.
