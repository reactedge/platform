---
name: common
description: Shared ReactEdge widget guidance for defining outcomes, checking runtime integrations, validating adapted widgets and preserving package compatibility.
---

# Shared widget guidance

## Observable outcomes

Give each distinct observable outcome its own use case.

## Runtime integrations

Read the consuming widget’s contract and runtime schema. Match the names in `integration.requires` to the entries in `integrations` and check the fields the widget reads.

Use a dedicated ReactEdge Express service for third-party requests, credentials,
provider response mapping and resilience. Keep rendering in the widget.

### Local API routing

Before changing a widget's dev command or Vite configuration, trace one
request from the browser to the service in standalone development and in
the consuming host. A relative URL resolves against the page origin.
Check which component forwards it in each environment.

Keep the template dev command and reuse existing host or platform routing
where it supports the required workflow. If standalone development needs
a widget-specific proxy, document why, the route prefix, the local target
and how to start both processes. Keep the proxy development-only. If the
same need recurs, propose a shared preset before duplicating configuration.

When adding, changing or removing a proxy, verify a representative request
through both the standalone dev server and the host using a safe test
service. Check that the production build works without the dev proxy.
Report any unverified path explicitly.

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
