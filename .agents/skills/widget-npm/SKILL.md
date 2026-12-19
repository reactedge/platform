---
name: widget-npm
description: ReactEdge widget npm entry points, TypeScript declarations, packaging, tarball checks and publishing.
---

# Widget npm packages

- **npm root** — `api/package.ts` exports `Widget` from `src/bootstrap/view/Widget.tsx`. Declare the actual options and all root exports in `api/types/index.d.ts`. Preserve existing named exports, including `WidgetComponent` where already exposed.
- **npm preview** — When publishing `./ssr`, pair `api/ssr.tsx` with `api/types/ssr.d.ts`. The entry re-exports the widget’s `WidgetComponent` from its bootstrap module. Only expose this subpath when the widget supplies a server preview. This React component takes props.
- Keep declarations for every public JavaScript entry under `api/types/` so TypeScript resolves implementation imports correctly. CSS assets are separate.

## Shared npm packaging

- Use `packages/widget-build/shared-resources/widget-preset/buildNpmPackage.mjs` from the widget root. Pass the widget's Vite `build` function. Keep package identity, version, description and peer dependencies in the private widget package.json. The preset derives the npm scope, repository, public publish configuration and allowlist. It must leave the store release untouched.
- Standard styles come from `src/styles/widget.css` and are available through `./styles.css`. Shadow widgets with inline styles must not publish an empty stylesheet.
- Reuse `testNpmPackage.mjs` for dual-entry package metadata and tarball checks. Keep representative contracts, bootstrap examples and markup assertions in each widget. Run `npm run test:package` and pack `./dist/npm` before publishing. Check package consumers against the new versions before removing host declarations.

## npm packaging checks

- Roll out per widget. Inventory named exports and actual mount options, generate declarations from source where possible, or maintain a small public declaration checked against the implementation. Keep private workspace aliases out of published types. Include declarations in the tarball and put `types` before `default` for each corresponding package export.
- Verify a strict TypeScript consumer can import each entry from the packed package without ambient shims. Remove host declarations only after the installed version supplies equivalent types. Preserve existing JS imports and publish changes under a fresh version.
