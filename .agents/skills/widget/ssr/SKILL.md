---
name: ssr
description: Server rendering, static views and rendering checks for ReactEdge widgets.
---

# Widget SSR

- All widget variants, including `runtime-shadow`, must implement SSR under `src/bootstrap/ssr/`. The file `src/bootstrap/ssr/render.tsx` must export `renderHtml` with positional parameters in the order `(config, runtime, bootstrap)`. Omit unused trailing parameters and preserve the order of those retained.
- Keep the static view in `src/bootstrap/view/WidgetView.tsx` when present. Follow [config](../config/SKILL.md) to resolve the public contract with `readPreviewConfig` for SSR and npm previews.
- Define the named export `WidgetComponent` in `src/bootstrap/ssr/WidgetComponent.tsx` for every variant. Remove the legacy `src/bootstrap/widget-ssr-component.tsx` after migrating its imports.
- The platform uses `renderHtml` for string rendering. The npm preview uses `WidgetComponent` with props.
- Follow [npm](../npm/SKILL.md) for the npm preview entry point and declarations.
- Keep browser-only imports out of the server entry.
- Exercise server rendering with representative props, namespace and content assertions.

## Local verification

Run `mise run widget-ssr <widget>` from the platform root. The task rebuilds the npm package and renders `public/default.json` through the source `renderHtml` and packaged `WidgetComponent` in Node without runtime or bootstrap data. Both must produce non-empty HTML that matches after trimming outer whitespace. Keep widget-specific assertions for expected content.

Use `mise run widget-ssr contactus --html` to save the matching HTML fragment to `widgets/contactus/dist/ssr-preview.html`.
