---
name: runtime-shadow-widget
description: Adapt a ReactEdge runtime-shadow widget to use the API dependency specified by its runtime contract in place of the default GraphQL integration.
---

# Runtime-shadow widget

Use when creating or converting a `runtime-shadow`

Follow the mandatory root `AGENTS.md`. This skill describes the task procedure, not the quality gates.

## Procedure

1. Collect the widget name, API endpoint or contract, expected response shape, and rendering requirements.
2. For a new widget, follow [widget-scaffold](../widget-scaffold/SKILL.md) with the `runtime-shadow` variant.
3. Check [runtime integrations](../widget-common/SKILL.md#runtime-integrations) and identify the API dependency, request context, authentication, typing, and error behavior. Do not invent interfaces.
4. Shadow widget can reuse the patterns from the Google Review widget to understand its system state provider access, updates, and cleanup and use it as a reference.
 If the reference cannot be located, report this rather than guessing.
5. The shadow widget template comes with GraphQL running and observability.
6. Implement typed API data flow and loading, empty, success, and error behavior. Handle stale requests and cleanup; reuse the system state provider pattern.
7. Run the shared [widget structure](../widget-common/SKILL.md#widget-structure) check, then satisfy the widget standards and global engineering gates.

## Completion report

Report widget path, API dependency used, GraphQL integration removed, state provider pattern, MCP validation outcomes, and the verification results required by the referenced standards.
