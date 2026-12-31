# ReactEdge engineering standards

These mandatory rules apply to all platform changes, regardless of agent, skill, or workflow.

- **Complexity:** Run Lizard on platform source code when created or modified. Every checked function must have cyclomatic complexity (CCN) **at most 10**; refactor any function above 10. A project average is not sufficient. Exclude generated, vendored, and dependency files.
- **Function length:** ESLint must warn when a function or method exceeds 250 lines.
- **Git workflow:** Make implementation changes on a task-specific branch. When the task is complete, commit the task changes and push that branch to its matching remote branch without waiting for a separate push request. Keep unrelated working-tree changes out of the task commit and preserve them.
- **Quality:** Run applicable lint, strict TypeScript, build, and test checks for changed components; report actual results and do not treat unexecuted checks as passing.

## Agent orchestration

- Identify the general and specialist skills applicable to the task before delegation.
- Delegate using the roles registered in `.codex/config.toml`:
  - Shared infrastructure under `packages/` to `platform-agent`.
  - Widget creation or maintenance under `widgets/` to the
    matching specialist when available, otherwise `widget-agent`.
  - Express service creation or maintenance under `widgets-api/`
    to `widget-api-agent`.
  - Configuration dependencies and control panel maintenance
    to `configure-agent`.
- Provide delegated agents with the task scope, applicable
  skill references and acceptance criteria.
- Delegated agents must follow applicable general and
  specialist skills.
- Keep architectural decisions, shared interfaces, integration
  and final verification coordinated by the main agent.
