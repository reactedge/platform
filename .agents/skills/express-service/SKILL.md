---
name: express-service
description: Create an Express service under ReactEdge platform widgets-api/ using the Operational Intelligence MCP scaffold.
---

# Express service creation

Use when creating a new Express service in `reactedge/platform/widgets-api/`.
Follow the mandatory root `AGENTS.md` standards.
Apply the [shared API service guidance](../api-service/SKILL.md) when implementing the service.

## Sources of truth

- Destination: `reactedge/platform/widgets-api/<service-name>`.
- Scaffold: the Express service creation operation exposed by the Operational Intelligence MCP associated with `reactedge/operational-intelligence`. Discover its real schema and output; do not invent tool names or parameters.
- Implementation conventions: established patterns in `reactedge/platform/widgets-api/`. Do not substitute conventions from unrelated platform areas.

## Procedure

1. Establish widgets-api name, responsibility, API routes/contracts, dependencies, configuration, and expected behavior.
2. Inspect existing platform widgets-api and discover the Operational Intelligence MCP Express scaffold operation and its arguments.
3. Invoke MCP to scaffold under `widgets-api/<api-service-name>`; verify the target and avoid overwriting unrelated files. Do not manually recreate the scaffold.
4. Run an MCP service-structure validator if available. If not, inspect against the documented scaffold contract and explicitly report that MCP validation was unavailable.
5. Implement service behavior while retaining the scaffold's route, middleware, error handling, configuration, and lifecycle separation.
   Apply shared traffic management middleware to every route and design it to support new traffic policies without changing router logic.
6. Follow existing `widgets-api/` patterns for logging, telemetry, health checks, shutdown, and dependency injection where applicable.
7. Add typed request/response contracts, input validation, error handling, and tests without embedding credentials or environment-specific endpoints.
8. Re-run MCP service-structure validation if available after implementation. Verify actual service startup, endpoint behavior, and global engineering standards.

## Completion report

Report service path, MCP scaffold and validation results, implemented routes/contracts, configuration changes, and verification outcomes required by `AGENTS.md`. Mark unexecuted checks as not run.
