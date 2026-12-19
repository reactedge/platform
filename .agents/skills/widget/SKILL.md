---
name: widget
description: Standards for creating and maintaining ReactEdge widgets.
---

Applies to every newly created or modified widget in `reactedge/platform`

This document contains widget-specific standards.

Use [widget-scaffold](../widget-scaffold/SKILL.md) for new widget generation, public API entry points and structure checks on new or modified widgets.

Use [widget-capability](../widget-capability/SKILL.md) for descriptions and use cases. Use [widget-contract](../widget-contract/SKILL.md) for configuration schemas and contract validation. Follow [widget-test](../widget-test/SKILL.md) for platform verification.

Use [widget-react](../widget-react/SKILL.md) for React component structure, JSX, props, hooks, controllers and state.

Use [widget-ssr](../widget-ssr/SKILL.md) for server rendering and preview checks.

Use [widget-npm](../widget-npm/SKILL.md) for npm packaging and publishing checks.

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

## Required verification

- Run the widget's applicable build and test commands. Both must pass; a scaffold validation alone is not enough.
- Run applicable lint and strict TypeScript checks.
- Apply the platform-wide Lizard CCN limit defined in the root `AGENTS.md`.
- If deployment occurs, apply the post-deployment MCP workspace validation rule in `AGENTS.md`.
- Record command results and failures. Do not mark unexecuted checks as passed.
