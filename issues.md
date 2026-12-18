# Platform follow-ups

## Keep server previews and initial client markup aligned

Banner needs the same initial slide, controls and namespace when rendered
by the server and when hydrated in the browser. The standard SSR entry
points each own the namespace wrapper, so reusing the complete client root
inside WidgetView would nest that wrapper. Evaluate sharing the inner view
and providers in the widget template. Cover both SSR entry points and
hydration with a test that checks for a single namespace and no mismatches.

## Review Playwright server startup for widget tests

The platform launcher starts Vite and runs the shared development config
against port 5173. Evaluate letting the shared Playwright config start and
wait for the selected widget and handle port conflicts. Keep the existing
single-widget, all-widget and debug commands working without per-widget
configuration files.

## Support server rendering in the shared activity provider

When no host element is supplied, ActivityContextProvider reads
`document.documentElement`. Server rendering has no document, so a preview
using this provider throws before the widget renders. Banner currently
supplies a per-render WidgetActivity directly through its local context.
Consider allowing the shared provider to omit the instance ID on the server
and test that browser hosts still supply their own instance ID.
