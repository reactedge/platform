---
name: api-service
description: Create, maintain or review Node.js API services under widgets-api/, including TypeScript classes, database models and service tests.
---

# API service development

Follow the platform engineering standards and the service's existing route, error, configuration and lifecycle conventions. For new Express services, also follow the [Express scaffold procedure](../express-service/SKILL.md).

## Classes and functions

- Prefer a class named for the responsibility it owns. Give public methods names that identify the operation and its subject, such as `WebsiteRepositoryInspector.defaultBranchCommitSha()`.
- A short standalone function is fine for a focused operation. If it exceeds 30 lines, move the responsibility into a class and split the work into small private methods. Keep each method within 30 lines too. Count from the declaration through the closing brace, including blank lines and comments.
- Keep dependencies and state private to the class. Use descriptive names for properties, parameters and intermediate values. Keep request-specific state out of shared instances.
- Preserve existing callers with a short exported function that delegates to the class when needed. Keep business decisions out of that function.

## Database access

- Put SQL, parameter binding, row mapping and transaction handling in dedicated database models. Give callers operations such as `reviewHistory(orderId)` that return typed domain data.
- Keep routes, controllers, CLI commands and business logic free of SQL. Pass the database model or its connection through the service's existing dependency mechanism.
- Preserve ordering, filtering, atomic writes and rollback behavior when moving queries. Test them with an isolated database.

## Verification

Run the service's lint, strict type check, build and relevant tests. Check changed functions and methods with Lizard for the platform complexity limit and the 30-line limit. Exercise affected HTTP or CLI flows and mock external providers in tests.
