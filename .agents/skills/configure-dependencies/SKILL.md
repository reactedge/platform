---
name: configure-dependencies
description: Add or update ReactEdge runtime integration dependencies through both the interactive configure script and the browser control panel.
---

# Configure dependencies

1. Read the consuming widget's checked-in contract and runtime schema. Match the exact name from `integration.requires` and the fields the consumer reads from `integrations`. Use the service's documented URL or the existing runtime default when there is one.
2. Define persisted settings and defaults in `.env.sample`. Preserve support for existing store files that lack the new settings. Values written into public runtime JSON must be safe to expose to the browser.
3. Wire prompts, persistence and runtime generation in `launcher/scripts/widgets-configure.sh`. In `launcher/control-panel`, wire form inputs in `index.html` and read, validate, preview and save in `configuration.ts`. Use a capability toggle when the dependency can be omitted, and scope widget-specific integrations to the consumers that need them.
4. Run the control-panel configuration tests. Smoke-test `mise run configure` and `mise run configure:ui` with an isolated repository fixture and target directory because both entry points can overwrite shared runtime JSON. Verify that a saved store reloads its settings and generated runtime JSON matches the consumer schema in both flows. For optional integrations, verify the disabled case. For widget-specific integrations, verify that unrelated widget and template runtime files omit the dependency.
