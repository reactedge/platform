---
name: widget-ssr
description: Server rendering, static views and npm server previews for ReactEdge widgets.
---

# Widget SSR

- All widget variants, including `runtime-shadow`, must implement SSR under `src/bootstrap/ssr/`. The file `src/bootstrap/ssr/render.tsx` must export `renderHtml` with positional parameters in the order `(config, runtime, bootstrap)`. Omit unused trailing parameters and preserve the order of those retained.
- Keep the static view in `src/bootstrap/view/WidgetView.tsx` when present.
- **npm preview** — When publishing `./ssr`, pair `api/ssr.tsx` with `api/types/ssr.d.ts`. The entry re-exports the widget’s `WidgetComponent` from its bootstrap module. Only expose this subpath when the widget supplies a server preview. This React component takes props. The platform uses `renderHtml` for string rendering regardless of whether the package exposes `./ssr`.
- Keep browser-only imports out of the server entry.
- Exercise server rendering with representative props, namespace and content assertions.
