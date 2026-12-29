# Widget testing follow-ups

[PR #143 review](https://github.com/reactedge/platform/pull/143#pullrequestreview-6426532387)
asked for smaller changes. Start with the confirmed import failure. For each
other item, reproduce the problem or agree on the need before changing code.
Use one PR per item and record the result of the check.

## Deployed tests

1. **Restore the interactive command.** Strict TypeScript reports TS2305 in
   `services/orchestrator/test.ts`. It imports `selectTarget` and `selectWidgets`,
   but the modules export `TargetSelector` and `WidgetSelector`. Fix only the
   calls. Check that `mise run widgets-test` reaches both prompts and runs a
   read-only suite against a test store.
2. **Report failures to the shell.** `test-widget.ts` catches a failed suite
   and logs it. The launcher can then print success. Run one failing suite
   followed by a passing one. Both should run and the command should exit
   nonzero. Repeat with both passing and expect zero.
3. **Check the store URL.** A missing `SITEURL` can leave a previous shell
   value in use. Select a test store with no URL while the shell points to
   another local server. Verify that no request reaches that server.
4. **Decide whether CI needs unattended selection.** The restored
   `widgets-test.sh` supports debug mode and interactive selection. If needed,
   try a store and two widget names without prompts. Check that an unknown
   name stops the run and two instances of one widget run its suite once.

## Local tests

5. **Check server readiness.** `widget-test.sh` starts the dev server in the
   background. Playwright immediately targets port 5173. Try a slow startup
   and an occupied port separately. Confirm the selected widget answers,
   or fail clearly without touching the other server. Preserve debug and
   `all` runs.
6. **Isolate Website Quote data.** The restored dev config starts no API.
   Run the widget and API from their separate repositories against temporary
   data. Verify that a saved quote can be reopened and cleanup leaves the
   developer's database untouched. Document setup before adding automation.

## Coverage and structure

7. **Try the capability list on USP.** Pair each observable use case with
   one independently written Playwright title. Run the widget and review
   skipped cases separately. Decide whether a shared title check is useful
   by deliberately renaming one test and checking for the mismatch.
8. **Define MCP use cases before adding tests.** List the expected outcomes
   of widget creation and validation for each variant. Map them to existing
   MCP tests, then add one missing case at a time. Start by checking that
   adding or removing widget-owned specs leaves structure validation unchanged.
9. **Review package preview files separately.** The current validator rejects
   Website Quote's `api/ssr.tsx` and `api/types`. Agree which files each variant
   supports. Check a valid preview and an unexpected file against that list.

## Widget installation

10. **Allow installed widgets to fetch development branches.** The installer
    uses `git clone --depth 1 --branch="$tag"`, which limits the default fetch
    to the release tag. In `widgets/quote`, `git fetch origin` succeeded but
    `git switch --track origin/fix/ssr-contract` failed with `invalid reference`
    even though the branch existed on GitHub.

    Keep the requested tag checked out and configure future fetches to include
    remote branches. For an existing installation, run these commands inside
    the widget repository.

    ```bash
    git remote set-branches origin '*'
    git fetch origin
    git switch --track origin/fix/ssr-contract
    ```

    Verify with a fresh tagged install. Confirm HEAD matches the requested
    tag, then fetch and switch to an existing remote branch without manually
    changing the fetch configuration. Confirm the local branch tracks origin.

## Widget lifecycle

11. **Assess whether hosts need an explicit unmount API.** The
    [Listen Intent review](https://github.com/reactedge/widget-listenintent/pull/2#discussion_r5088931865)
    deferred this question. Repeated mounts reuse the React root, and React
    removes the visibility listeners on unmount. Removing a container from
    the DOM alone does not unmount React. Check whether a host discards or
    reuses containers and needs to release resources explicitly. If a real
    use case requires it, agree on a shared browser and npm lifecycle contract
    and test cleanup, repeated teardown and remounting across instances.
