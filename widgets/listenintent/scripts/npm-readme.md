# @reactedge/listenintent

Import `Widget` from `@reactedge/listenintent` to mount the widget.
Import `WidgetComponent` from `@reactedge/listenintent/ssr` for server rendering.
Import `@reactedge/listenintent/styles.css` for styling.

Use the public contract in `public/default.json` with `integration.requires` set to
`["listenintentApi"]`. For browser use supply `runtime.integrations.listenintentApi.baseUrl`
(e.g. `http://localhost:8035`) and `bootstrap: undefined`. The service must accept
`POST /v1/listenintent/evaluate`. Only a submitted story, level and answer are sent.
The preview needs only `contract`. Optional `contract.translations` maps French
interface strings to their translations. Exercise content and submitted answers stay French.

## Game visibility

After the exercise renders, dispatch `game-seen` or `game-hidden` on its container.
Each event produces one ReactEdge visibility activity. The host controls analytics
consent and collection. Calling `Widget` again updates the same container.
Import `unmount` from `@reactedge/listenintent` and call `unmount(container)`
before removing the container to release its listeners.
