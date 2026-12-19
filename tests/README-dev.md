# Widget browser tests

Install Playwright Chromium and run these commands from the platform root.
For writing specs and matching tests to `capability.json`, see the
[widget test skill](../.agents/skills/widget/test/SKILL.md#behaviour-and-coverage).

## One local widget

```bash
mise run widget-test -- websitequote
mise run widget-test -- usp debug
WIDGET_TEST_PORT=15173 mise run widget-test -- sellerlisting
```

Run once per installed widget. Append `debug` for the Playwright inspector.
The launcher starts the dev server on `127.0.0.1:5173`, waits for readiness
and stops it afterwards. If the port is busy, choose a free `WIDGET_TEST_PORT`.

For Website Quote, check out the [widget](https://github.com/reactedge/widget-websitequote)
in `widgets/websitequote` and the [API](https://github.com/reactedge/api-websitequote)
in `widgets-api/websitequote`. Install dependencies in both. The launcher
starts the API on port 18096 with a temporary database.

Setting `WIDGET_TEST_SPEC` skips the coverage check. Unset it and run the
full local suite before committing.

## Deployed widgets

```bash
mise run widgets-test
STORE_CODE=trader mise run widgets-test -- sellerfinder sellerlisting
STORE_CODE=trader mise run widgets-test -- debug sellerlisting
```

Choose the store and widgets interactively or supply them as shown above.
The orchestrator uses `SITEURL` from `services/orchestrator/.env.<store>`
and the deployed `workspace/<store>/registry.json`. It ignores stale shell
URLs and starts no local services. Registry instances share their base
widget’s suite.

Keep deployed tests read-only. Mock payments and skip real submissions.
The command runs all selected suites and exits nonzero if any fail.

Find artifacts for both modes in `tests/test-results/<project>/<widget>`,
where `<project>` is `local` or `deployed`.
