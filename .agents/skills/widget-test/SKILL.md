---
name: widget-test
description: Write, run or debug ReactEdge widget browser tests using widget-test for local development and widgets-test for deployed stores.
---

Read the `developer_instructions` in [widget-test.toml](../../../.codex/agents/widget-test.toml)
before choosing a launcher or changing browser specs. Run the selected mise task
from the platform root. Keep Playwright orchestration in the platform.

Start with the widget's `capability.json`. Each single-line `useCases` entry
must match exactly one Playwright test title and describe the behaviour
its assertions verify. Write the outcome for the integrator. Exercise theme
and viewport variants as steps within one test using the same acceptance
criteria. Check for missing behaviours when reviewing coverage.

When tests share a starting page, first try the practical `test.beforeEach`
pattern in the guide. Check that the widget loaded and reuse a typed root
`Locator` for assertions and interactions within each test.
