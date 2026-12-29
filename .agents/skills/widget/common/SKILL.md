---
name: common
description: Shared ReactEdge widget guidance for defining outcomes, checking runtime integrations, validating adapted widgets and preserving package compatibility.
---

# Shared widget guidance

## Observable outcomes

Give each distinct observable outcome its own use case.

## Configuration resolution

Keep configuration resolution in `src/bootstrap/config/Config.ts`. Parse the public contract and any required runtime inputs with their schemas. Merge the validated integration fields the widget uses into the resolved configuration, freeze the result and expose its TypeScript type.

Views, components and hooks consume the resolved configuration directly. Keep parsing, freezing, integration lookups and configuration type extensions out of those consumers.

When SSR or a preview needs only the public contract, expose a contract-only resolver from the same module. Keep required integration validation in the browser resolver and verify that missing runtime data prevents API requests.

## Runtime integrations

For host events and cross-widget signals, follow [events-binding](../events-binding/SKILL.md).
Keep widget-specific behaviour out of shared template files and the entire `src/activity/` folder.

Read the consuming widget’s contract and runtime schema. Match the names in `integration.requires` to the entries in `integrations` and check the fields the widget reads.

Use a dedicated ReactEdge Express service for third-party requests, credentials,
provider response mapping and resilience. Keep rendering in the widget.

## Secrets

Keep secrets and private credentials server-side. Never include them in widget contracts, browser runtime configuration or client bundles.
For Turnstile, expose only the public site key to the widget.

## Widget structure

Keep public assets under `public/assets/`. Give each structural UI element a CSS file
named for its purpose. Import it through `src/styles/entry.ts` for shadow widgets
or `src/styles/widget.css` otherwise.

Each widget owns its internal semantics within the host page.

- Omit page-level `main` and avoid `h1`. Match `h2`–`h6` to the host hierarchy.
- Use `section` for labelled groups, `article` for independent content and `nav` for navigation.
- Use `p` for prose, `ul` or `ol` for lists, `dl` for definitions, `table` for tabular data and `figure` for media.
- Use native forms, labels, buttons and links. Avoid generic wrappers and do not use `div`.

Validate the widget structure with the MCP widget validator after adapting the widget.

## Package compatibility

Preserve existing JavaScript imports and named exports, including `WidgetComponent` where already exposed.
