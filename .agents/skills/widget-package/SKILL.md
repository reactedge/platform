---
name: widget-package
description: Build, test and version a ReactEdge widget npm package, add a typed SSR entry or migrate a JavaScript consumer to a package preview.
---

Read [the widget rules](../widget/SKILL.md) first. Use the platform checkout containing the shared preset and the intended widget branch. Check both Git revisions. The platform and widget repositories move independently.

## Scope the change

1. Inventory the host imports, locked version, root exports, styles, peer dependencies, contract, bootstrap, runtime and existing handoff. Check the registry and pending branches before picking a version.
2. Keep the platform string renderer under `src/bootstrap/ssr/` and preserve its positional API. Expose the React preview through a thin named `WidgetComponent` re-export in `api/ssr.tsx`. Reuse the widget view and namespace. Keep browser initialisation, secrets and service calls out of the server import. Leave genuinely client-only widgets alone.
3. Preserve `api/package.ts`, existing root exports, generic mount options and any required runtime. Describe actual props in `api/types/ssr.d.ts` and the root API in `api/types/index.d.ts`. Check for private aliases. Keep the current CSS delivery and store build. Avoid redesigning hydration or the adapter.
4. Keep host data selection in the host. Pass the same relevant data to both phases. Replace differing previews using the current mount mechanism. Retain normal React hydration for a shared interactive view. Never copy preview JSX into the host. Record unrelated findings in [issue documentation](../../../docs/issues/widget-npm-ssr.md).

## Build and verify

- Set `build:package` to `node ../../packages/widget-build/shared-resources/widget-preset/packageWidget.mjs`. Keep metadata in the private source package and consumer guidance in `scripts/npm-readme.md`. The preset owns the generated manifest, export map and file list.
- Have `test:package` run the build then `node scripts/test-package.mjs`. Use the shared `testNpmPackage.mjs` checks plus widget-specific server rendering assertions for real content and namespace. Exercise root imports and verify CSS only when exported.
- Run the widget checks in the widget rules. From the platform run `mise run widget-package -- <id>`. From the widget run `npm pack ./dist/npm` and inspect the contents. Install that tarball in a clean consumer with React peers. Test both imports with strict TypeScript and no ambient shims. Verify the initial HTML outside scripts, disabled JS, mount switch, normal handoff and absence of duplicate content.
- For a new release, use a fresh version in the widget manifest and matching lockfile. Reuse an unpublished candidate if already prepared. Rebuild and verify the exact artifact. Publish only the authorised, reviewed artifact to the intended registry with public access. Verify version, visibility, integrity and the installed SSR export.
- Update the host pins and regenerate its lockfile from the registry respecting release-age policy. Remove redundant declarations once the installed types pass. Run a frozen install, production build and route tests before merging. Track publication and end-to-end approval separately.
