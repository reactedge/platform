# @reactedge/learntolisten

Import `Widget` from `@reactedge/learntolisten` to mount the widget.
Import `WidgetComponent` from `@reactedge/learntolisten/ssr` for server rendering.
Import `@reactedge/learntolisten/styles.css` for styling.

Use the public contract in `public/default.json` with `integration.requires` set to
`["listenintentApi"]`. For browser use supply `runtime.integrations.listenintentApi.baseUrl`
(e.g. `http://localhost:8035`) and `bootstrap: undefined`. The service must accept
`POST /v1/listenintent/evaluate`. Only a submitted story, level and answer are sent.
The preview needs only `contract`. Optional `contract.translations` maps French
interface strings to their translations. Exercise content and submitted answers stay French.
