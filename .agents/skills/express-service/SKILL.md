---
name: express-service
description: Create or maintain Express APIs in widgets-api/ using the Operational Intelligence observable server template.
---

# Express services

Follow the root AGENTS.md standards for new services and changes to existing routes.

For OpenAI workflows, also follow the [OpenAI API service skill](../openai-api-service/SKILL.md).

## Source of truth

Use `reactedge/operational-intelligence` → `packages/server-template/` for the
Express structure and request tracing. Inspect the template and its status route
alongside the installed APIs in `widgets-api/`. The status route has no business domain.
Compare the domain layout with `widgets-api/beachfinder/src/model/beachfinder/`
or `widgets-api/vocabularytrainer/src/model/words/`.

## Before editing

1. Establish the service name, port, responsibilities, routes, authentication,
   request and response types, dependencies and configuration.
2. Discover the Operational Intelligence MCP scaffold and any service-structure
   validator. Check the actual schema and output location. The current
   `create_server` operation accepts `name` and `port` and generates a directory
   relative to the MCP server root. Do not invent a destination argument.
3. For a **new service**, invoke the MCP scaffold. Verify its output and place
   the generated service in `widgets-api/<service-name>/` without overwriting
   existing work. Do not recreate the template by hand.
4. For an **existing service**, compare its startup, middleware, router,
   controller and observability files with the canonical template. Keep its
   contracts and data intact. Do not scaffold over it.
5. Run the MCP structure validator if available. Otherwise check the template
   files directly and report that the validator was unavailable.

## Organize service code

- Keep `src/index.ts` and `src/config.ts` at the source root. Put operator
  commands in `src/cli/` and shared server infrastructure in `src/lib/`.
- Group business rules, types, persistence and provider integrations by
  responsibility under `src/model/<domain>/`. Use the singular `model`.
  A small service can use one domain. Website Quote separates `quote/`,
  `build/` and `publication/` so reviewers can follow each stage.
- For existing services, trace a request from router to controller to model.
  Check the source root for misplaced business logic. When moving modules,
  update imports, asset paths relative to the module, CLI scripts and tests.

## Implement a route

- Keep startup in `src/lib/server.ts`. In `src/lib/initilisers/index.ts`, set up
  telemetry and the request operation, then access middleware and route
  registration. Preserve health checks, lifecycle and shutdown handling.
- Configure parsing and access controls in `src/access/` or route middleware.
  For signed webhooks preserve the original bytes before JSON parsing.
- Register routers in `src/routes/index.ts`. Mount them using
  `config.route.servicePrefix` and inject their dependencies. Follow
  `src/routes/status-router.ts` for `createRouteOperationMiddleware`.
- Use typed handlers in `src/controller/` for validation, responses and error
  handling. Delegate business logic to the model. Follow
  `src/controller/status-handler.ts` for the child operation. Complete it on
  success and failure, including early exits. Keep credentials, private payloads
  and raw provider errors out of logs, spans and responses.
- Keep environment-specific configuration outside handlers. Document the
  contract, configuration and operator commands. Test successful requests,
  invalid input, authorization failures and relevant side effects.

## Reviewer routes and dry runs

When an operator command exercises an API workflow, have the CLI call a
dedicated authenticated route on the running service. Route the request
through the same middleware, controller and tracing conventions as other
endpoints. If the service is unavailable, explain how to start it. Avoid a
silent fallback that bypasses the route.

For Website Quote, `npm run review -- dry-run REFERENCE` calls
`POST /websitequote/review/dry-run`. Keep reviewer access separate from
customer quote tokens. Share the real renderer and validators, use local
sample content, and write previews separately. Preserve the quote, build
report and paid output. Skip payment, billable AI calls and publishing.

Return timing, completed checks, skipped steps, output locations and the
next action for the current quote status. Test the CLI against a running
API with isolated data. Check authorization failures, malformed requests,
unchanged live state and the route span under its parent request span.

## Verification and report

Check the template files and domain layout again after implementation. Start the actual service
with isolated test data, exercise its health and changed routes, and verify
request and route tracing. Run applicable AGENTS.md checks. Report the service
path, scaffold or existing-service comparison, validation results, route and
configuration changes, checks run and any unexecuted checks.
