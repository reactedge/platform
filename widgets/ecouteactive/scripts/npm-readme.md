# @reactedge/ecouteactive

Import `Widget` from `@reactedge/ecouteactive` to mount the widget.
Import `WidgetComponent` from `@reactedge/ecouteactive/ssr` for server rendering.
Import `@reactedge/ecouteactive/styles.css` for styling.

Use the public contract in `public/default.json` with `integration.requires` set to
`["ecouteApi"]`. For browser use supply `runtime.integrations.ecouteApi.baseUrl`
(e.g. `http://localhost:8035`) and `bootstrap: undefined`. The service must accept
`POST /v1/ecoute/evaluate`. Only a submitted story, level and answer are sent.
The preview needs only `contract`. Optional `contract.translations` maps French
interface strings to their translations. Exercise content and submitted answers stay French.
