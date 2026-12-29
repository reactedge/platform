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

Use the platform [Intent Engine](../../services/intent-engine/README.md) with
`OPENAI_API_KEY` set in the server environment. From `services/intent-engine`,
run `FRONTEND_URL=http://localhost:5173 docker compose up --build`.
From this widget directory run `npm ci --workspaces=false` and `npm run dev`.
Open the Vite URL and use the exact same origin in `FRONTEND_URL`.

The browser host supplies this runtime configuration in
`public/reactedge-runtime.json` for local development.

```json
{"integrations":{"intentApi":{"baseUrl":"http://localhost:8000"}}}
```

Submitting sends the displayed story, level and answer to
`POST /v1/ecoute/evaluate`. Intent Engine forwards the exercise to its
configured model. Use fictional examples and keep personal information out
of answers. The SSR and npm previews need only the public contract.

## Verify

From the platform root run `mise run widget-test -- ecouteactive` for Chromium.
The browser suite intercepts evaluation requests and needs no API key.
From the widget directory run `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/*.test.ts`
for configuration and preview tests.
