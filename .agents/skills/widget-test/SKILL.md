---
name: widget-test
description: Write, run or debug ReactEdge widget browser tests using widget-test for local development and widgets-test for deployed stores.
---

Read the `developer_instructions` in [widget-test.toml](../../../.codex/agents/widget-test.toml)
before choosing a launcher or changing browser specs. Run the selected mise task
from the platform root. Keep Playwright orchestration in the platform.

Read `capability.json` before editing specs. Pair each `useCases` entry with
exactly one identically titled Playwright test under `tests/`. Follow the shared rule for
[observable outcomes](../widget-common/SKILL.md#observable-outcomes). Update both files together and check for behaviours
missing from both. Follow [widget-capability](../widget-capability/SKILL.md)
when writing use cases.

When tests share a starting page, first try the practical `test.beforeEach`
pattern in the guide. Check that the widget loaded and reuse a typed root
`Locator` for assertions and interactions within each test.
