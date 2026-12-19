---
name: widget-test
description: Write, run or debug ReactEdge widget browser tests using widget-test for local development and widgets-test for deployed stores.
---

Read the `developer_instructions` in [widget-test.toml](../../../.codex/agents/widget-test.toml)
before choosing a launcher or changing browser specs. Run the selected mise task
from the platform root. Keep Playwright orchestration in the platform.

Use [widget-contract](../widget-contract/SKILL.md) for the behavioural contract and its mapping to Playwright tests.

When tests share a starting page, first try the practical `test.beforeEach`
pattern in the guide. Check that the widget loaded and reuse a typed root
`Locator` for assertions and interactions within each test.
