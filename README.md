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
2. Enter the Site URL and the absolute path to the platform root (for example,
   your Magento installation), then choose the environment and capabilities.
   If the site has a product catalog, provide an example SKU and category.
   Maps and reviews share one Google API key; reviews also need a Place ID.
   The Vocabulary Trainer API defaults to `http://localhost:8000`. Set its base
   URL to the word service address reachable from the browser.
3. Click **Review changes** to inspect the workspace setup, allowed URL hosts,
   and files to change. The Site URL host is included automatically; local
   hosts are included in development. Add other domains only for absolute URLs
   used in widget contracts.
4. Click **Save configuration** to write the files. This creates
   `.env.<store-code>`, the store workspace and registry from `workspace.sample/default`,
   the store’s release directory, service environment files, and
   widget runtime JSON. The target workspace is created alongside the platform
   root.

Saving another store replaces the shared widget runtime JSON and
`services/ssr/.env`. For a site without a catalog, disable widgets that require
SKU and catalog services in the store registry before building. SSR port and
public URL settings are retained in the configuration but hidden in this basic
form while unused.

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

# 5. Magento integration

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
STORE_CODE=default npm run build:shared-react
STORE_CODE=default npm run test:shared-react
```

Replace `default` with the store code. The build writes to
`workspace/<store-code>/release/source/`. The host loads
`react-shared@19.2.8.iife.js` from that directory once, before any widget script.
Widget scripts keep the `widget-<name>@<version>.iife.js` filename. Use ordered
`defer` scripts and call the widget mount APIs after their scripts have loaded.
Publish the runtime and its widgets together. When replacing a cached bundle
at the same URL, invalidate that URL as part of the rollout.

## 7. Deploy widgets

For server-side rendering (SSR), [start Redis on port 6380](services/orchestrator/ssr-worker/README.md#local-redis).
The manifest build uses `REDIS_URL` to connect the orchestrator and SSR worker
to the same queue. Select the store and widgets when prompted.

```bash
REDIS_URL=redis://127.0.0.1:6380 mise run widgets-build-manifest
mise run widgets-deploy -- default
```

Replace `default` with the store selected during the manifest build. You can
rebuild a subset of widgets. Deployment syncs each distinct widget referenced
by all current store manifests, including instances from earlier builds. Registry
entries without manifests do not trigger a source sync. Deployment writes
bundles and the React runtime to `reactedge/<store-code>/release/source/`
beside the store’s manifests and SSR output. Other stores remain untouched.

When upgrading a host, build and publish each store’s complete set of deployed
widgets before switching its asset reader. Resolve the registry and release
relative to the same store directory that contains `manifests/`. In the Next.js
adapter, update `getRegistry` and `readFileWidgetSourceContent` in
`src/reactedge/Model/RegistryReader/AssetsReader.ts` to use these paths.

```ts
const registryPath = path.join(storePath, "registry.json");
const assetPath = path.join(storePath, "release", "source", widgetName, filename);
```

Use the same release directory for the React runtime. Deployment leaves
previously published files outside the selected store untouched.

---

## 8. Configure integrations

### Seller Finder

Seller Finder loads members from the [Python Members API](https://github.com/digitalrisedorset/directory-data/tree/dfb4d158afa4fb11c51c0fa9d6b86c2bea2f3e07/api).
Keep the API private. Expose a same-origin GET route on the store that forwards
to the configured service prefix and `/members`. For example, on a Tradehome
host with the API on loopback and no service prefix, add this location to
the store's Nginx server block.

```nginx
location = /api/members {
    limit_except GET { deny all; }
    proxy_pass_request_headers off;
    proxy_pass_request_body off;
    proxy_set_header Content-Length "";
    proxy_pass http://127.0.0.1:8100/members?directory=tradehome;
}
```

Use `artmosaic` for the artist directory. The fixed upstream query selects
the directory on the server. Keep database credentials out of browser settings.

1. Enable the Seller Finder directory API and Google Maps in `mise run configure`
   or `mise run configure:ui`. Supply the Maps key and the public URL
   `/api/members?directory=tradehome` or `/api/members?directory=artmosaic`.
   The store settings are `DIRECTORY_API_ENABLED=1` and `DIRECTORY_API_URL`.
   Leave the integration disabled for stores without Seller Finder.
2. Remove `data.sellers` from each Seller Finder contract, including aliases.
   Set `integration.requires` to `["googleMaps", "directoryApi"]`. Keep the map
   settings and translations. Hosts mounting the npm package directly should
   pass the endpoint as `runtime.integrations.directoryApi.url` alongside
   `googleMaps.apiKey` and pass the same contract to the preview and browser.
3. Check that the public route returns a JSON array, then verify the map,
   speciality filters and search results. The widget fetches once on mount
   and filters locally. Seller Listing receives the search results as before.

For local testing, serve the widget through a host that proxies `/api/members`
as shown above, or set `DIRECTORY_API_URL` to an absolute public endpoint
that allows requests from the Vite origin.
The Python API supports only `tradehome` and `artmosaic`. Other directories
need a compatible members endpoint before upgrading.

### Server-side rendering

Enable server-side rendering:

```bash
bin/magento config:set reactedge/widgets_ssr/enabled 1
```

---

### 9. Enable widgets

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

## 10. Revert to Magento UI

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

## 11. Modify and redeploy a widget

The selected target’s `STORE_CODE` determines which registry to load from
`workspace/<store-code>/registry.json`. Stores can use different instance names,
contracts and bundle versions. Widget source code remains shared.

New stores start with `workspace.sample/default/registry.json`. Configuration
preserves each existing store’s registry and stops if that file is missing.

Each entry requires a `contract` filename. Set `widget` only for an additional
instance of a base widget. Optional `css` and `imageOptimisation` settings are
preserved. The build ignores legacy `active` and `ssr` fields. With `SSR_ENABLED=1`,
all widgets use static SSR. Per-widget strategies are deprecated.

Select the full set you want to deploy each time you run `widgets-build-manifest`.
A successful build replaces `registry.json` with that selection, including all
instances of each selected widget. It removes obsolete manifests and SSR outputs.
Unselected definitions move to `registry.unselected.json` in the same store so
they remain available next time. This file stays local during deployment.

Find the widget's contract in the selected or unselected registry.

Either update that contract or create a new contract and update the registry to reference it.

For example, change the Product Gallery presentation mode from "tile" to "gallery" in its contract.

Rebuild the affected manifests and publish them to the same store. Replace
`default` with your store code.

```bash
REDIS_URL=redis://127.0.0.1:6380 mise run widgets-build-manifest
mise run widgets-deploy -- default
```

Then clear the ReactEdge Magento cache:
```bash
bin/magento cache:clean reactedge
```

## 12. Project tasks

Mise is used as a task runner. The commands it executes are defined in
`mise.toml`, with supporting scripts in `launcher/scripts/`, and can be
inspected before running them.

| Command | Purpose |
| --- | --- |
| `mise run configure` | Generates the local ReactEdge configuration |
| `mise run widget-dev -- <widget>` | Starts a widget locally with Vite |
| `mise run widget-build -- <widget> [store]` | Builds one widget for the given store (defaults to `STORE_CODE` or `default`) |
| `REDIS_URL=redis://127.0.0.1:6380 mise run widgets-build-manifest` | Builds manifests and queues SSR jobs for widgets with SSR enabled |
| `mise run widgets-deploy -- <store>` | Syncs the store workspace. With `PHP_ENV=0`, skips `registry.json`, `manifests/`, `ssr/` and `release/` and preserves existing target copies |
| `mise run widget-test -- <widget>` | Runs tests for a selected widget |


## 13. MCP server

ReactEdge provides an MCP server that exposes platform documentation and
development tools to MCP-compatible clients.

Start the server with:

```bash
npx @modelcontextprotocol/inspector npx tsx mcp/server.ts default
npx @modelcontextprotocol/inspector npx tsx browser-mcp/server.ts default
