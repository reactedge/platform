# Puzzle of the Day API

Run `npm ci` and `npm start` in this directory. The API listens on
`http://127.0.0.1:8101` by default. Set the widget's
`integrations.puzzleofthedayApi.baseUrl` to the public base URL of the service.

`GET /status` returns `{"status":"ok"}`. The widget supplies the visitor's
local calendar date to `GET /puzzle?date=YYYY-MM-DD`. For example,
`GET /puzzle?date=2026-12-23` returns

```json
{
  "word": "bateau",
  "clue": "Boat",
  "hint": "The word ends with eau, the French word for water."
}
```

Missing, repeated or invalid dates return HTTP 400 with
`{"error":{"code":"invalid_date"}}`. The 21 entries in `src/model/puzzles.json`
rotate in order from 1970-01-01. Use three to eight letters per French word
and at least two distinct letters. Restart the service after editing the file.

Set `PORT` to change the local port. `FRONTEND_URL` accepts a comma-separated
list of allowed browser origins and defaults to `http://localhost:5173`.
The two routes share a per-IP limit of 100 requests per minute in each process.
Configure OpenTelemetry using `OTEL_HOST` and `OTEL_SERVICE_NAME` as shown
in `.env.sample`.

Run `npm run typecheck` and `npm test` to verify the service.
