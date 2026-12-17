---
name: widget
description: Standards for creating and maintaining ReactEdge widgets.
---

Applies to every newly created or modified widget in `reactedge/platform`

This document contains widget-specific standards.

## Scaffold and contracts

- **Widgets:** Use `packages/widget-template/` as the canonical widget template
- **Widget CSS:** Give each distinct structural UI element its own intent-named CSS file and import it through the widget's style entry point. Shadow widgets use `src/styles/entry.ts`; other widgets use `src/styles/widget.css`.
- Create widgets through the ReactEdge MCP widget creation operation.
- Each widget must contain `public/default.json` and `public/reactedge-runtime.json`.
- Both files must parse as valid JSON and conform to the applicable widget/runtime contract schemas. Confirm consistency with the widget implementation
- Validate the widget structure using the MCP widget validator.

## Source layout

- API entry points: `api/package.ts` is the package export entry point. Each widget must also
  keep exactly one variant entry point: `api/widget.tsx`, `api/runtime-widget.tsx`, or `api/runtime-shadow-widget.tsx`, according to
  its template. Preserve the existing variant filename and public API.
- Hook placement: Put feature hooks (controllers and domain, infrastructure, or UI behavior) under
  `src/hooks/`, organized by responsibility or feature. Do not place hook files under
  `src/components/` or a component's child-component folder. Hooks that expose state owned by a
  provider may stay beside that provider under `src/state/`.
- Empty directories: Remove empty directories left behind by scaffolding or refactors (for example,
  an unused `src/services/magento/`) instead of keeping placeholder folders.

### Bootstrap folder responsability:
- Config validation: `src/bootstrap/config/` owns widget configuration and schema files.
- SSR: `src/bootstrap/ssr/render.tsx` must export `renderHtml` with positional parameters in the order `(config, runtime, bootstrap)`. Omit unused trailing parameters; preserve the order of those retained and avoid unnecessary placeholders. Keep SSR implementations under `src/bootstrap/ssr/`. Runtime-shadow widgets may omit SSR.
- Widget View:
- `src/bootstrap/view/` owns `Widget.tsx` and `WidgetView.tsx` when those files
  exist. `Widget.tsx` exposes the widget's React mounting/component API for NPM packages;
  `WidgetView.tsx` renders the widget's widget static view.
- Other startup and host integration code belongs under `src/bootstrap/`.

### React component structure:
- Single JSX tree: Each React component should return one JSX tree. Render mutually exclusive states
  through conditional children inside that tree instead of multiple early returns containing JSX.
- Child components: Do not keep local subcomponent functions inside a React component file. When a component contains multiple JSX-producing subfunctions or distinct UI sections, extract each section into a child React component in its own `.tsx` file, render it as `<Child />`, and pass its inputs as props. Place those files in a folder named after the parent React component, alongside the parent component file. For example, `SearchPanel.tsx` can render `SearchPanel/ConnectorFilter.tsx`; for `WidgetVocabularyTrainerView`, place its child components under `WidgetVocabularyTrainerView/` beside `WidgetVocabularyTrainerView.tsx`. Keep non-visual helpers (for example, formatting or data transformation functions) as ordinary functions rather than components.
- JSX size: Keep the JSX returned by each React component to 30 lines or fewer. Extract focused child components when a component's JSX would exceed this limit.
- JSX line width: Target 60–150 characters per substantive JSX line, counting indentation, and never exceed 150. Do not put multiple elements on one line to save vertical space; break attributes and children into readable lines. Short tags and short labels may be shorter; do not pad them to meet the target.
- props drills: When forwarding a callback or event handler through a React component tree, pass
  it through at most two React components from its owner to the component that
  invokes it. If the path would exceed two components, first consider moving the handler owner closer to its consumer.
  Use a widget-scoped context when state or actions are genuinely shared by multiple descendants, not solely to satisfy this limit.
  Do not introduce a global context or package for this purpose.

- props structure: use no more than six top-level props per component.
  When related values need to travel together, group them into a typed object by purpose.
  Avoid arbitrary bags that combine unrelated concerns, and do not use grouping to hide excessive handler forwarding.

- feature controller: Keep a React component focused on rendering. Extract orchestration into a
  feature-scoped controller hook when the component owns multiple related state transitions or
  effects, such as service loading/retry plus a game/session lifecycle, timers, and response
  handling. A useful signal is that understanding the component requires following effects,
  callbacks, and conditional screen branches in addition to its JSX.
  The controller owns that feature's state, lifecycle effects, and action handlers, then returns
  a typed view model containing only the data and actions the UI needs. Prefer a discriminated
  `screen` or `status` union when the UI has mutually exclusive loading, error, active, and
  completed states; this keeps impossible combinations out of the view.
  Keep the widget component as a small composition point that calls the controller and renders
  the view. Place the controller under `src/hooks/` in the appropriate feature/responsibility
  folder. If the controller itself starts combining
  distinct lifecycles, split those into focused feature hooks and compose them in the controller.
  Do not create a controller merely to move JSX, duplicate state ownership, or collect unrelated
  widget concerns into one catch-all object. Keep the view model scoped to the feature and do not
  use it to hide excessive prop drilling.

- destructured parameters: destructure controller result, then use those names directly.
  Avoid keeping the whole result under a generic variable such as `controller` throughout the render.

### state
- scope-state context: Use Intent Discovery's local state pattern as an example: `widgets/intentdiscovery/src/state/Intent/IntentStateProvider.tsx` owns the
  state and `widgets/intentdiscovery/src/state/Intent/useIntentState.ts` gives descendants access through a widget-local hook.
  Follow its ownership and local-access pattern, not necessarily its single-context shape. Keep context providers as close as practical to the descendants that share the
  value.
  Avoid combining frequently changing state and stable actions in one broad context when splitting them or keeping values stable would reduce unnecessary renders.
  Register a shared event listener at the provider or feature boundary rather than independently in every consumer.

### HTML semantic
- widget semantic HTML Rules: ReactEdge widgets are self-contained UI components, not standalone pages. Apply semantic HTML according to content and purpose.
1. widgets must not introduce a page-level `main`. Use `section` when its content has a meaningful label or heading.
2. widget owns semantics: Each widget defines its internal HTML independently.
3. `article`: Use only for independently meaningful content, not automatically as a widget wrapper.
4. `nav`: Use for navigation widgets (e.g. MegaMenu), not informational widgets (e.g. USP).
5. Headings: Use `h2`–`h6` according to the host's heading hierarchy; avoid widget-owned `h1`.
6. `p`: Use for descriptive and explanatory text.
7. `ul` / `ol`: Use for collections and ordered sequences (USP, results, steps).
8. `dl` / `table` / `figure`: Use for definitions, tabular data and media.
9. `form` / `label` / `button` / `a`: Use native HTML semantics for inputs, actions and links.
10. `div`: Do not use `div`. Always choose the most appropriate semantic HTML element for the content or interaction.

### Others
- code standards: Follow the mandatory engineering standards in: AGENTS.md

- widget assets: Keep widget-owned public assets under the widget's public/assets/ directory.
  When a widget's contract references those assets, use the deployable workspace asset path and coordinate the corresponding copies into
  workspace.sample/default/assets/<widget-id>/. Validate both contract and asset copies before reporting the widget as deployable.

-APIs: Third-party API must use a dedicated service: provider requests, credentials, and provider-specific response mapping must be part of a dedicated ReactEdge Express service. The widget responsability is rendering and the API logic/security/resilience concerns must not be mixed into the widget code.

## SSR and npm entry points

- Keep API modules thin. For example, `api/ssr.tsx` re-exports `WidgetComponent` from bootstrap. Keep contract parsing, runtime decisions, JSX and wrappers in bootstrap and shared views. The npm component and platform string renderer have distinct signatures. Keep browser-only imports out of the server entry.
- Derive the root class from the canonical config constant with `className={\`reactedge-${WIDGET_ID}\`}`. Do not repeat the widget ID in JSX. Reuse shared presentation components and pass through any page bootstrap the view requires.
- Ship TypeScript declarations for **every public JavaScript entry**, including the package root and each supported subpath such as `./ssr`. These describe different APIs. Do not invent a server export for a client-only widget. CSS assets are separate.
- Roll out per widget. Inventory named exports and actual mount options, generate declarations from source where possible, or maintain a small public declaration checked against the implementation. Keep private workspace aliases out of published types. Include declarations in the tarball and put `types` before `default` for each corresponding package export.
- Verify a strict TypeScript consumer can import each entry from the packed package without ambient shims. Exercise server rendering with representative props, namespace and content assertions. Remove host declarations only after the installed version supplies equivalent types. Preserve existing JS imports and publish changes under a fresh version.

## Shared npm packaging

- Follow [the widget package workflow](../widget-package/SKILL.md) alongside these rules. Set `build:package` to `node ../../packages/widget-build/shared-resources/widget-preset/packageWidget.mjs` from the widget root. The CLI resolves the widget’s Vite build. Avoid local build wrappers. Keep package identity, version, description and peer dependencies in the private widget package.json. The preset derives the npm scope, repository, public publish configuration and allowlist. It must leave the store release untouched.
- Centralise public widget types in `api/types/`. Give nested records meaningful names and reuse them in the SSR component and related domain types through type-only imports. Define shared fields once. Keep map, service or runtime details out of a preview that does not consume them. Preserve existing public names and keep published declarations independent of private source paths.
- Use `unknown` at untrusted contract and runtime boundaries and validate before use. For validated data, avoid `any`, loose dictionaries and repeated anonymous shapes. Derive narrower types from existing definitions when their semantics match.
- Keep declaration sources in `api/types/index.d.ts` and, for previews, `api/types/ssr.d.ts`. Using a separate directory prevents TypeScript from resolving a declaration import to the same-named implementation. Preview widgets provide a thin `api/ssr.tsx` entry. Preserve existing root exports when adding `./ssr`.
- Standard styles come from `src/styles/widget.css` and are available through `./styles.css`. Shadow widgets with inline styles must not publish an empty stylesheet.
- Reuse `testNpmPackage.mjs` for dual-entry package metadata and tarball checks. Keep representative contracts, bootstrap examples and markup assertions in each widget. Run `npm run test:package` and pack `./dist/npm` before publishing. Check package consumers against the new versions before removing host declarations.

## Required verification

- Run the widget's applicable build and test commands. Both must pass; a scaffold validation alone is not enough.
- Run applicable lint and strict TypeScript checks.
- Apply the platform-wide Lizard CCN limit defined in the root `AGENTS.md`.
- If deployment occurs, apply the post-deployment MCP workspace validation rule in `AGENTS.md`.
- Record command results and failures. Do not mark unexecuted checks as passed.
