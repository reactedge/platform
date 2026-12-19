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
- Keep widget configuration and schemas in `src/bootstrap/config/`.
- All widget variants, including `runtime-shadow`, must implement SSR under `src/bootstrap/ssr/`. The file `src/bootstrap/ssr/render.tsx` must export `renderHtml` with positional parameters in the order `(config, runtime, bootstrap)`. Omit unused trailing parameters and preserve the order of those retained.
- Keep the static view in `src/bootstrap/view/WidgetView.tsx` when present.
- Keep other startup and host integration code under `src/bootstrap/`.
- Remove empty directories left by scaffolding or refactors, such as an unused `src/services/magento/`.

## Public API entry points

- **Browser mount** — Keep exactly one browser entry for the widget variant. Preserve its filename and public `mount` signature.

  | Variant | Browser entry | Arguments to `mount` |
  | --- | --- | --- |
  | Standard | `api/widget.tsx` | `element, contract, bootstrap` |
  | Runtime | `api/runtime-widget.tsx` | `element, contract, bootstrap, runtime` |
  | Runtime-shadow | `api/runtime-shadow-widget.tsx` | `element, contract, bootstrap, runtime` |

- **npm root** — `api/package.ts` exports `Widget` from `src/bootstrap/view/Widget.tsx`. Declare the actual options and all root exports in `api/types/index.d.ts`. Preserve existing named exports, including `WidgetComponent` where already exposed.
- **npm preview** — When publishing `./ssr`, pair `api/ssr.tsx` with `api/types/ssr.d.ts`. The entry re-exports the widget’s `WidgetComponent` from its bootstrap module. Only expose this subpath when the widget supplies a server preview. This React component takes props. The platform uses `renderHtml` for string rendering regardless of whether the package exposes `./ssr`.
- Keep API modules thin. Keep contract parsing, runtime decisions, JSX and wrappers in bootstrap and shared views. Keep browser-only imports out of the server entry.
- Keep declarations for every public JavaScript entry under `api/types/` so TypeScript resolves implementation imports correctly. CSS assets are separate.

## Validate changes

Validate the widget structure with the MCP widget validator after adapting the widget.
