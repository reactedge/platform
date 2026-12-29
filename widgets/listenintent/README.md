# Écoute active

Read a short story in French and identify what is difficult for the speaker.
Switch levels to practise a different listening skill on the same story.

| Level | Task |
| --- | --- |
| Débutant | Choose the main difficulty from three descriptions. |
| Intermédiaire | Describe the difficulty in your own words. |
| Avancé | Explore the difficulty without prescribing a solution. |

For example, if a speaker cannot plan childcare because shifts change at short
notice, try « Comment ces changements affectent-ils votre vie de famille ? »
An instruction such as « Demandez un planning fixe » jumps to advice.

## Game visibility

Dispatch a `game-seen` or `game-hidden` event on the mounted `<listenintent-widget>`
element when the host reveals or hides it. Each notification produces one
`reactedge:activity` event on `window` with `detail.phase` set to `visibility`
and `detail.message` set to the notification name.

Calling `mount` again on the same element updates that instance. Call
`window.ReactEdge_listenintent.unmount(element)` before removing it to release
the React root and its listeners. Hiding the game alone keeps it mounted.

The widget records these events locally through ReactEdge activity. The host
controls analytics consent and whether to enable telemetry collection.

## Run locally

Check out this widget at `widgets/listenintent` inside a ReactEdge platform
checkout with its dependencies installed. The build loads shared presets from
`../../packages/widget-build`.

Follow the README in `py-api-listenintent` to start the Python FastAPI engine on
`http://localhost:8035`. Set `OPENAI_API_KEY` only in the engine’s environment.
Allow the Vite origin (normally `http://localhost:5173`) in the engine’s CORS
configuration.

From the platform root, start the widget in another terminal.

```sh
cd widgets/listenintent
npm ci --workspaces=false
npm run dev
```

Open the URL Vite prints. If the port changes, update the allowed origin in
the engine.

## Configure the API

Set the public base URL in the **Listen Intent API base URL** field of `mise run configure:ui`
or the matching prompt in `mise run configure`. Both save `LISTENINTENT_API_BASE_URL`
for the store. Keep the OpenAI key out of these settings.

The browser host supplies this runtime configuration in
`public/reactedge-runtime.json` for local development.

```json
{"integrations":{"listenintentApi":{"baseUrl":"http://localhost:8035"}}}
```

Submitting sends the displayed story, level and answer to
`POST /v1/listenintent/evaluate`. The API sends the exercise to OpenAI. Use fictional
examples and keep personal information out of answers. The SSR and npm previews need only the public contract.

## Verify

From the platform root run `mise run widget-test -- listenintent` for Chromium.
The browser suite intercepts evaluation requests and needs no API key.
From the widget directory run `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/*.test.ts`
for configuration and preview tests.
