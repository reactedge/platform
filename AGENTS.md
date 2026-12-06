# ReactEdge engineering standards

These mandatory rules apply to all platform changes, regardless of agent, skill, or workflow.

- **Complexity:** Run Lizard on platform source code when created or modified. Every checked function must have cyclomatic complexity (CCN) **at most 10**; refactor any function above 10. A project average is not sufficient. Exclude generated, vendored, and dependency files.
- **Function length:** ESLint must warn when a function or method exceeds 250 lines.
- **Git workflow:** Make implementation changes on a task-specific branch. When the task is complete, commit the task changes and push that branch to its matching remote branch without waiting for a separate push request. Keep unrelated working-tree changes out of the task commit and preserve them.
- **Skill validation gate:** Before pushing work governed by a skill, turn every applicable instruction and verification item in that skill into an itemized checklist and validate each one individually. Record evidence for passing items and a concrete reason for any item marked not applicable. Resolve failed items before pushing; if an applicable item cannot be validated, do not push until it has been validated.
- **Quality:** Run applicable lint, strict TypeScript, build, and test checks for changed components; report actual results and do not treat unexecuted checks as passing.
- **Widgets:** For every newly created or modified widget, follow `.agents/skills/widget/SKILL.md` regardless of agent or workflow.
- **Deployment:** After every completed deployment, run the platform MCP workspace-structure validation operation and report its result. Discover the actual tool/schema rather than inventing an operation. 

## Codex sub-agent delegation

When the user requests delegated implementation work, the main Codex agent acts as the launcher using the roles registered in `.codex/config.toml`:

- Delegate workspace registry and sample workspace definition maintenance to `registry-agent`.
- Delegate widget creation or maintenance under `widgets/` to the matching specialist registered in `.codex/config.toml` and defined in `.codex/agents/widgets/` when available. Use `widget-agent` for general widget work.
- Delegate Express service creation or maintenance under `services/` to `service-agent`.
- For mixed tasks, delegate separable widget and service work to their respective agents, coordinate shared interfaces, and integrate their results. Avoid simultaneous edits to the same files.
- Keep architecture decisions, cross-cutting changes, and final verification coordinated by the main agent. Do not claim a delegation or tool run occurred unless it actually did.
- Each sub-agent follows its existing skill and the mandatory standards above; do not restate the skill workflow in the launcher.

