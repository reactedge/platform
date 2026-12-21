---
name: scaffold
description: Scaffold ReactEdge widgets through MCP and validate their template structure and entry points.
---

# Widget scaffold

## Create a widget

1. Use `packages/widget-template/` as the canonical widget template.
2. Discover the ReactEdge MCP widget creation operation and its schema. Use that operation to generate the requested widget variant.
3. Validate the generated widget with the MCP widget structure validator. Resolve structural failures before adapting the scaffold.

## Package scripts

For every widget variant, preserve all scripts from `packages/widget-template/package.json.template` in the widget’s `package.json`. Keep each script name and purpose when adapting its command. Add widget-specific scripts alongside the shared scripts.

After adaptation, compare the final `scripts` entries with the current template. If a script does not apply to the widget, document the exception in the widget’s `README.md`. Include the exact `npm run <script>` command, the reason and any replacement. Never silently drop a command or replace it with a no-op.

## Widget tests

Keep generic specs out of templates. Exclude widget test folders from template comparisons.
Write [widget tests](../test/SKILL.md) once the widget has its own use cases.

## Widget structure

- Follow [contract](../contract/SKILL.md) for public JSON files, configuration schemas and contract validation.
- Follow [ssr](../ssr/SKILL.md) for server rendering and static views.
- Keep other startup and host integration code under `src/bootstrap/`.
- Remove empty directories left by scaffolding or refactors, such as an unused `src/services/magento/`.

## Public API entry points

- **Browser mount** — Keep exactly one browser entry for the widget variant. Preserve its filename and public `mount` signature.

  | Variant | Browser entry | Arguments to `mount` |
  | --- | --- | --- |
  | Standard | `api/widget.tsx` | `element, contract, bootstrap` |
  | Runtime | `api/runtime-widget.tsx` | `element, contract, bootstrap, runtime` |
  | Runtime-shadow | `api/runtime-shadow-widget.tsx` | `element, contract, bootstrap, runtime` |

- Follow [npm](../npm/SKILL.md) for package entry points and declarations.
- Keep API modules thin. Keep contract parsing, runtime decisions, JSX and wrappers in bootstrap and shared views.

## Validate changes

Follow the shared [widget structure](../common/SKILL.md#widget-structure) check after adaptation.
