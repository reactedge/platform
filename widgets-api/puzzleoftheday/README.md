# Puzzle of the Day API

Run `npm ci` and `npm start` in this directory. The API listens on
`http://127.0.0.1:8101` by default. Set the widget's
`integrations.puzzleofthedayApi.baseUrl` to the public base URL of the service.

`GET /status` returns `{"status":"ok"}`. The widget supplies the visitor's
local calendar date to `GET /puzzle?date=YYYY-MM-DD`. For example,
`GET /puzzle?date=2026-12-23` returns

```json
{
  "lines": ["Se mettre sur son", "trente-et-un"],
  "choices": {
    "A": "To get all dressed up",
    "B": "To arrive late",
    "C": "To make a toast"
  },
  "correct": "A",
  "feedback": "Correct! It means to get all dressed up."
}
```

Missing, repeated or invalid dates return HTTP 400 with
`{"error":{"code":"invalid_date"}}`. The four café idioms in
`src/model/puzzle.ts` rotate in order from 2026-12-23 and repeat every four days.
The widget checks the chosen letter against `correct` and shows the supplied
feedback when the answer matches.

Set `PORT` to change the local port. `FRONTEND_URL` accepts a comma-separated
list of allowed browser origins and defaults to `http://localhost:5173`.
The two routes share a per-IP limit of 100 requests per minute in each process.
Configure OpenTelemetry using `OTEL_HOST` and `OTEL_SERVICE_NAME` as shown
in `.env.sample`.

Run `npm run typecheck` and `npm test` to verify the service.
