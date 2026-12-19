---
name: widget-scaffold
description: Scaffold ReactEdge widgets through MCP and validate their template structure and entry points.
---

# Widget scaffold

## Create a widget

1. Use `packages/widget-template/` as the canonical widget template.
2. Discover the ReactEdge MCP widget creation operation and its schema. Use that operation to generate the requested widget variant.
3. Validate the generated widget with the MCP widget structure validator. Resolve structural failures before adapting the scaffold.

## Widget structure

- Follow [widget-contract](../widget-contract/SKILL.md) for public JSON files, configuration schemas and contract validation.
- Follow [widget-ssr](../widget-ssr/SKILL.md) for server rendering, static views and npm previews.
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
- Keep API modules thin. Keep contract parsing, runtime decisions, JSX and wrappers in bootstrap and shared views.
- Keep declarations for every public JavaScript entry under `api/types/` so TypeScript resolves implementation imports correctly. CSS assets are separate.

## Validate changes

Validate the widget structure with the MCP widget validator after adapting the widget.
