---
name: widget
description: Standards for creating and maintaining ReactEdge widgets.
---

Applies to every newly created or modified widget in `reactedge/platform`

This document contains widget-specific standards.

Use [widget-scaffold](../widget-scaffold/SKILL.md) for new widget generation, public API entry points and structure checks on new or modified widgets.

Use [widget-capability](../widget-capability/SKILL.md) for descriptions and use cases. Use [widget-contract](../widget-contract/SKILL.md) for configuration schemas and contract validation. Follow [widget-test](../widget-test/SKILL.md) for platform verification.

Use [widget-react](../widget-react/SKILL.md) for React component structure, JSX, props, hooks, controllers and state.

## Source layout

- **Widget CSS:** Give each distinct structural UI element its own intent-named CSS file and import it through the widget's style entry point. Shadow widgets use `src/styles/entry.ts`; other widgets use `src/styles/widget.css`.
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

## SSR and npm packaging checks

- Roll out per widget. Inventory named exports and actual mount options, generate declarations from source where possible, or maintain a small public declaration checked against the implementation. Keep private workspace aliases out of published types. Include declarations in the tarball and put `types` before `default` for each corresponding package export.
- Verify a strict TypeScript consumer can import each entry from the packed package without ambient shims. Exercise server rendering with representative props, namespace and content assertions. Remove host declarations only after the installed version supplies equivalent types. Preserve existing JS imports and publish changes under a fresh version.

## Shared npm packaging

- Use `packages/widget-build/shared-resources/widget-preset/buildNpmPackage.mjs` from the widget root. Pass the widget's Vite `build` function. Keep package identity, version, description and peer dependencies in the private widget package.json. The preset derives the npm scope, repository, public publish configuration and allowlist. It must leave the store release untouched.
- Standard styles come from `src/styles/widget.css` and are available through `./styles.css`. Shadow widgets with inline styles must not publish an empty stylesheet.
- Reuse `testNpmPackage.mjs` for dual-entry package metadata and tarball checks. Keep representative contracts, bootstrap examples and markup assertions in each widget. Run `npm run test:package` and pack `./dist/npm` before publishing. Check package consumers against the new versions before removing host declarations.

## Required verification

- Run the widget's applicable build and test commands. Both must pass; a scaffold validation alone is not enough.
- Run applicable lint and strict TypeScript checks.
- Apply the platform-wide Lizard CCN limit defined in the root `AGENTS.md`.
- If deployment occurs, apply the post-deployment MCP workspace validation rule in `AGENTS.md`.
- Record command results and failures. Do not mark unexecuted checks as passed.
