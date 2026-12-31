# Welcome to ReactEdge

## 1. Clone the repository

```bash
git clone https://github.com/reactedge/platform ReactEdge
cd ReactEdge
```

---

## 2. Install Mise

ReactEdge uses Mise for tool version management and project tasks.

### macOS

```bash
brew install mise
```

### Linux / other platforms

Activate Mise for your shell by following the setup instructions shown after installation, or the official Mise documentation.

```bash
curl https://mise.run | sh
```

Verify:

```bash
mise --version
```

When you first enter the ReactEdge repository, Mise may ask you to trust
the project's mise.toml:
```bash
mise trust
```

You can inspect mise.toml before trusting it.

---

## 3. Install ReactEdge dependencies

Install all project dependencies:

```bash
npm ci
```

---

## 4. Configure ReactEdge

### Browser setup

From the repository root, start the local configuration UI:

```bash
mise run configure:ui
```

Or use `npm run configure:ui` if Node is already available. The UI itself needs
no installed project dependencies. Open <http://127.0.0.1:4173> in your browser.

1. On a fresh clone, select **Create new environment** and enter a store code.
   To edit an existing configuration, select it from the list and click
   **Load selected environment**.
2. Enter the site URL, choose the environment and enable the required capabilities.
   For a catalog, provide an example SKU and category. Maps and reviews share a
   Google API key. Reviews also need a Place ID.
3. Click **Review changes** to inspect the files that will change.
4. Click **Save configuration** to write `.env.<store-code>`, the browser MCP
   environment and the widget and template runtime JSON.

Saving another environment replaces the shared runtime JSON.

To run the configuration tests:

```bash
node --experimental-strip-types --test launcher/control-panel/configuration.test.ts
```

### Existing script fallback

Keep using the existing interactive Bash setup while the browser workflow is
being validated:

```bash
mise run configure
```

---

### Magento integration

Change to your Magento or Mage-OS installation directory:

```bash
cd /path/to/magento
```

Update `composer.json`:

```json
"minimum-stability": "dev"
```

Install the ReactEdge bridge:

```bash
composer require reactedge/widgetbridge
```

Enable the module:

```bash
bin/magento module:enable ReactEdge_WidgetBridge
bin/magento setup:upgrade
```

---

### Install Magento layout integration

ReactEdge provides starter Magento layout files in:

```text
widgets/integration/magento/
```

These files define where the ReactEdge widgets are mounted within the Magento storefront.

Copy:

```text
widgets/integration/magento/*
```

to your active Magento theme:

```text
app/design/frontend/<Vendor>/<theme>/Magento_Catalog/layout/
```

If your theme already contains one of these layout files, **do not overwrite it**. Merge the ReactEdge layout instructions into the existing file instead.

The supplied files are starter integrations and can be adjusted to change widget placement within your theme.

## 5. Add a widget locally

The platform starts without any widgets. Add at least one widget before launching it locally:

```bash
mise run widget-install -- <widget-name> <version>
```

For example, to add four widgets, install each widget at its desired release tag:

```bash
mise run widget-install -- usp <version>
mise run widget-install -- productgallery <version>
mise run widget-install -- sizeguide <version>
mise run widget-install -- megamenu <version>
```

API repositories are managed separately under `widgets-api/`:

```bash
mise run api-install -- <api-name> <version>
mise run api-update -- <api-name> <version>
mise run api-remove -- <api-name>
```

### Publish a widget and review the platform lockfile

Run `mise run widget-update -- <widget-name> <version>` with a version such as `0.0.2`.
The command publishes the local widget files to the widget repository's `main` and creates `v<version>`.
It then updates the existing `packages["widgets/<widget-name>"].version` in the local platform
`package-lock.json` and in a clean checkout of platform `origin/main`.

If the remote entry needs updating, the command pushes `chore/widget-lock/<widget-name>/v<version>`.
Open a platform PR from that branch and verify only the widget version changed before merging.
Platform `main` keeps the previous version until the PR merges. Missing entries are skipped.

If the platform push fails, rerun the same command while the tag still points to the widget's
`main` tip and the local widget version matches. The retry leaves the widget tag untouched.
It checks an existing review branch and stops if the version conflicts.

### Publish a widget to npm

Build and test the npm package locally without publishing:

```bash
mise run widget-package -- websitequote
```

The generated package is in `widgets/websitequote/dist/npm/`. To rebuild, test and
publish it to the public npm registry:

```bash
mise run widget-publish -- websitequote
```

Use the desired widget name and make sure its source `package.json` already has
the intended, unpublished version and your npm account can publish to
`@reactedge`. The command runs the same package tests before publishing and
stops on failures. It publishes only the generated package, not the widget source,
and does not bump the version, create tags or push Git changes; use
`widget-update` separately for the GitHub release. npm rejects an existing
package version. Use `widget-package` for local verification without publishing.

## 6. Launch a widget locally

For example:

```bash
mise run widget-dev -- productgallery
```

or:

```bash
mise run widget-dev -- megamenu
```

---

### Shared React for browser widgets

Build and test the browser bundles for the installed widgets from the repository
root. Intent Discovery uses its own `vite_project` and requires its dependencies
to be installed there.

```bash
npm run build:shared-react
npm run test:shared-react
```

The build writes shared React to `dist/` and widget bundles to `dist/<widget>/`
under the repository root. Set `REACTEDGE_RELEASE_SOURCE` to override the output
directory for builds and tests. The host loads
`react-shared@19.2.8.iife.js` from that directory once, before any widget script.
Widget scripts keep the `widget-<name>@<version>.iife.js` filename. Use ordered
`defer` scripts and call the widget mount APIs after their scripts have loaded.
Publish the runtime and its widgets together. When replacing a cached bundle
at the same URL, invalidate that URL as part of the rollout.

## 7. Preview widget rendering locally

Run `mise run widget-ssr -- banner` to compare the widget’s server-rendered HTML
with its npm package preview. This runs in Node using the widget’s default
contract and requires no HTTP service.

## 8. Enable widgets

Enable the widgets you want to use:

```bash
bin/magento config:set reactedge/megamenu/enabled 1

bin/magento config:set reactedge/productgallery/enabled 1

bin/magento config:set reactedge/usp/enabled 1
```

Flush the cache:

```bash
bin/magento cache:flush
```

If the commands above fails, check that the module correctly installed:

```bash
bin/magento module:status ReactEdge_WidgetBridge
```

Inspect widget configuration:

```bash
bin/magento config:show reactedge/productgallery/enabled
bin/magento config:show reactedge/megamenu/enabled
bin/magento config:show reactedge/usp/enabled
```
---

## 9. Revert to Magento UI

Disable the widgets you don't want to use:

```bash
bin/magento config:set reactedge/megamenu/enabled 0

bin/magento config:set reactedge/productgallery/enabled 0

bin/magento config:set reactedge/usp/enabled 0
```

Flush the cache:

```bash
bin/magento cache:flush
```
---

## 10. Project tasks

Mise is used as a task runner. The commands it executes are defined in
`mise.toml`, with supporting scripts in `launcher/scripts/`, and can be
inspected before running them.

| Command | Purpose |
| --- | --- |
| `mise run configure` | Generates the local ReactEdge configuration |
| `mise run widget-dev -- <widget>` | Starts a widget locally with Vite |
| `mise run widget-build -- <widget>` | Builds shared React and one widget |
| `mise run widget-test -- <widget>` | Runs tests for a selected widget |
| `mise run widget-package -- <widget>` | Builds and tests the npm package locally without publishing |
| `mise run widget-publish -- <widget>` | Builds, tests and publishes the generated package to npmjs.org |


## 11. MCP server

ReactEdge provides an MCP server that exposes platform documentation and
development tools to MCP-compatible clients.

Start the server with:

```bash
npx @modelcontextprotocol/inspector npx tsx mcp/server.ts
npx @modelcontextprotocol/inspector npx tsx browser-mcp/server.ts default
```
