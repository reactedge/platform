# Widget browser tests

Run from the platform root with Playwright Chromium installed. See the
[widget test skill](../.agents/skills/widget/test/SKILL.md#behaviour-and-coverage)
for writing specs and checking coverage against `capability.json`.

## One local widget

```bash
mise run widget-test -- usp
mise run widget-test -- usp debug
```

The launcher starts the widget dev server and runs its Playwright suite.
Check test titles against use cases separately when the launcher does not enforce them.

## Deployed widgets

```bash
SITEURL=https://store.example ./node_modules/.bin/playwright test --config=tests/playwright.stage.config.ts widgets/banner/tests
```

Replace the example URL and confirm the target store before running. Keep tests read-only, mock payments
and skip real submissions. Report the target, command, results and any
skipped or blocked checks.

## Direct Playwright diagnostics

```bash
./node_modules/.bin/playwright   \
    test    \
    --config=tests/playwright.dev.config.ts   \
    widgets/banner/tests

PWDEBUG=1 ./node_modules/.bin/playwright   \
test    \
--config=tests/playwright.stage.config.ts   \
widgets/banner/tests \
--headed


PWDEBUG=1 ./node_modules/.bin/playwright \
test \
--config=tests/playwright.stage.config.ts \
widgets/banner/tests \
--headed

DEBUG=pw:api ./node_modules/.bin/playwright \
test \
--config=tests/playwright.stage.config.ts \
widgets/banner/tests \
--headed
```
