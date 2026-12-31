---
name: release
description: ReactEdge widget publishing, package consumer compatibility and deployment checks.
---

# Widget release

## npm publishing

- Run `npm run test:package` and pack `./dist/npm` before publishing. Check package consumers against the new versions before removing host declarations.
- Remove host declarations only after the installed version supplies equivalent types. Maintain [package compatibility](../common/SKILL.md#package-compatibility) and publish changes under a fresh version.

## Deployment

- Verify widget-owned public assets against the URLs used by the target host.
- If deployment occurs, apply the post-deployment MCP workspace validation rule in `AGENTS.md`.
