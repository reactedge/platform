---
name: test
description: Write, run or debug ReactEdge widget browser tests using widget-test for local development and widgets-test for deployed stores.
---

Run the platform launchers from the repository root. See the
[browser test guide](../../../../tests/README-dev.md) for local and deployed commands.
Keep deployed tests read-only. Mock payments and skip real submissions.

## Behaviour and coverage

- Read `capability.json` before editing specs. Follow [capability](../capability/SKILL.md)
  and the shared [observable outcomes](../common/SKILL.md#observable-outcomes) rule.
  Update capabilities and specs together. Check for behaviours missing from both.
- Each installed widget needs at least one `tests/*.spec.ts` file. Give every
  `useCases` entry exactly one identically titled Playwright test. Write titles
  independently of the array. Never generate empty tests or use array indices as titles.
- Both launchers check titles across the full suite. Assert behaviour beyond
  mounting with realistic inputs and the current contract, markup and interactions.
  Replace scaffold examples and stale selectors.
- Use `test.step` within one test to repeat the same assertions across themes,
  viewports and fixtures. Use deterministic local provider fixtures and verify
  the configured behaviour on deployed sites.

## Shared starting page

Use Playwright fixtures and relative URLs. Use the `local` and `deployed` project
names for target-specific behaviour. When tests share a starting page, try
`test.beforeEach` and scope interactions and assertions to the typed root.

```ts
let widget: Locator;

test.beforeEach(async ({ page }) => {
    await page.goto("/?reactedge_debug=eager");
    widget = page.locator("categoryfaq-widget").first();
    await expect(widget).toBeVisible();
});
```

- Install routes and init scripts before navigation. Group tests by prerequisites
  or use a helper for custom data, viewports or clocks. Avoid extra navigation.
  Never share a page via `beforeAll`.
- Check a stable rendered child if the host has no visible box. For intentional
  empty states, verify the mounted container and absence of content.
