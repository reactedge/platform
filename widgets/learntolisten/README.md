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

## Run locally

Start [api-listenintent](../../widgets-api/listenintent/README.md)
from `widgets-api/listenintent` with `npm ci` and `npm start`. Set
`OPENAI_API_KEY` only in the server environment. In another terminal,
run `npm ci --workspaces=false` and `npm run dev` from this widget
directory and open the Vite URL (normally `http://localhost:5173`). If Vite
uses another port, set the API’s
`FRONTEND_URL` to the exact Vite origin and restart the API.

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

From the platform root run `mise run widget-test -- learntolisten` for Chromium.
The browser suite intercepts evaluation requests and needs no API key.
From the widget directory run `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/*.test.ts`
for configuration and preview tests.
