# Widget browser tests

Run both commands from the platform root with Playwright Chromium installed.
Every installed widget owns a `tests/` directory with at least one Playwright
`*.spec.ts` file. Check current contracts and user-visible behaviour when updating
a widget. Replace template assertions with widget-specific checks. Use relative navigations
such as `page.goto("/?reactedge_debug=eager")`. The platform owns the Playwright
configuration, browser and server lifecycle. Widget packages can keep unit and
package tests.

## One local widget

```bash
mise run widget-test -- websitequote
mise run widget-test -- usp debug
WIDGET_TEST_PORT=15173 mise run widget-test -- sellerlisting
```

The launcher runs the selected widget's development script on 127.0.0.1,
waits for readiness and stops its servers after the run. The default port is 5173.
A port conflict fails the run without stopping another development server.
For websitequote, install the matching widget API dependencies first. The launcher
uses port 18096 and a temporary quote database. The local project is named `local`.

## Deployed widgets

```bash
mise run widgets-test
STORE_CODE=trader mise run widgets-test -- sellerfinder sellerlisting
STORE_CODE=trader mise run widgets-test -- debug sellerlisting
```

Set `STORE_CODE` or choose the environment interactively. The orchestrator reads
`services/orchestrator/.env.<store>` and the corresponding `workspace/<store>/registry.json`.
It uses that environment's `SITEURL`, even when the shell contains a stale URL.
Omit names to select deployed widgets interactively. Registry instances share their
base widget's suite. No development server starts. Each suite runs against the same
site and failures produce a nonzero exit after all selected suites have run.

Use read-only flows on deployed sites. Mock payments and skip real submissions.
The deployed project is named `deployed`. Artifacts are under
`tests/test-results/<project>/<widget>`.
