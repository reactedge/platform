---
name: widget-release
description: ReactEdge widget publishing, package consumer compatibility and deployment checks.
---

# Widget release

## npm publishing

- Roll out per widget.
- Run `npm run test:package` and pack `./dist/npm` before publishing. Check package consumers against the new versions before removing host declarations.
- Remove host declarations only after the installed version supplies equivalent types. Maintain [package compatibility](../widget-common/SKILL.md#package-compatibility) and publish changes under a fresh version.

## Deployment

- When a widget's contract references widget-owned public assets, use the deployable workspace asset path and coordinate the corresponding copies into
  workspace.sample/default/assets/<widget-id>/. Validate both contract and asset copies before reporting the widget as deployable.
- If deployment occurs, apply the post-deployment MCP workspace validation rule in `AGENTS.md`.
