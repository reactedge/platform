# ReactEdge widgets in JavaScript applications

Install the widget from npm and use the React and React DOM peer versions declared by that package. For example, run `npm install @reactedge/categoryfaq`. Commit the application lockfile. Check the installed version's exports before using optional entries.

## Rendering

- Use the named `Widget` from the package root for imperative mounting. Pass the container, store contract and any required runtime or bootstrap data. Keep service credentials out of client props.
- Where available, import `WidgetComponent` from `@reactedge/<id>/ssr` for initial HTML. Read the package declarations for the actual props. Keep the markup in the widget and select page content in the application.
- Use React hydration for a shared interactive view. Where the initial preview differs from the interactive markup, mount into a separate container and retire the preview when the widget is ready. Test with JavaScript disabled and check for duplicate content after mounting.
- Load an exported `styles.css` once before site overrides or copy the resolved asset into the site's public stylesheet pipeline. Widgets with embedded shadow styles may omit this export.

## Existing adapter installations

Direct npm imports do not require copying JavaScript into a release directory. For an existing adapter installation, preserve its manifest, store configuration, generated SSR output and CSS publishing step. Check whether the entry is a wrapper before replacing files. Keep the widget-specific handoff and any runtime settings intact.

## Building from the platform

Use the widget checkout under `widgets/<id>` with the matching platform preset. Run `mise run widget-package -- <id>` from the platform or `npm run test:package` from the widget. In the widget directory run `npm pack ./dist/npm`. Install the tarball in a consumer, check strict TypeScript imports and test the rendered HTML and client mount before publishing. The private source project stays private.
