# Widget browser tests

Run both commands from the platform root with Playwright Chromium installed.
Every installed widget owns a `tests/` directory with at least one Playwright
`*.spec.ts` file. Check current contracts and user-visible behaviour when updating
a widget. Replace template assertions with widget-specific checks. Use relative navigations
such as `page.goto("/?reactedge_debug=eager")`. The platform owns the Playwright
configuration, browser and server lifecycle. Widget packages can keep unit and
package tests.

## Widget behaviour contract

Write the expected behaviour first in the widget's `capability.json`. Each
`useCases` entry is a unique, self-contained line describing an observable
outcome. For example, the following entry belongs in the FAQ contract.

```json
{
  "useCases": [
    "Selecting an FAQ question reveals its answer and selecting it again hides the answer"
  ]
}
```

Use the exact sentence as the title of one Playwright test under `tests/`.
Assert both changes in visibility. Keep test titles independent of the array
so deleting or reordering entries cannot silently change what a test covers.
Write the outcome an integrator can rely on across themes. A change in
colour, layout, CSS, asset loading or data provider should leave the use
case and its acceptance criteria intact. Keep accessibility, readability
and interaction requirements explicit.

Exercise different themes, fixtures and viewport sizes with `test.step`
inside the same test. For example, each seller filter layout must return
the same sellers for a selected category. Give a scenario a separate use
case only when it promises a different behaviour. Shared setup and helper
functions do not need entries.

Both platform launchers compare the discovered titles across all `*.spec.ts`
files with the contract. Missing, extra, duplicate or invalid entries fail
the run. Order and describe group names are irrelevant. A deployed test
skipped for safety still has a title but leaves its behaviour unverified
on that site. A local diagnostic run restricted by `WIDGET_TEST_SPEC`
does not verify the full contract. Run the full local suite before committing.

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
