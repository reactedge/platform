# Listen Intent API

The `api-listenintent` Express service for `widget-learntolisten` in
`widgets/learntolisten` sends the French story and learner response to OpenAI Chat
Completions together. It asks for the main difficulties in the story, a verdict
based on the selected level and short feedback in French. Avoid entering
personal information. Model feedback may vary.

## Run locally

From `widgets-api/listenintent` with Node.js 22, run `npm ci` and
`cp -n .env.sample .env`. Set `OPENAI_API_KEY` in the server's `.env` and
run `npm start`. Keep this secret out of the browser and the widget contract.
`OPENAI_MODEL` defaults to `gpt-4o-mini` and must support JSON mode.

The server listens on 127.0.0.1, with `PORT` defaulting to 8035. Set the widget's
`integrations.listenintentApi.baseUrl` to `http://localhost:8035`. For cross-origin
requests set `FRONTEND_URL` to the comma-separated allowed browser origins,
including ports. It defaults to `http://localhost:5173`. The process limits
traffic to 30 requests per minute per IP. Use authenticated access and spending
limits before exposing the paid API through a public gateway.

## Endpoints

`GET /listenintent/status` returns `{"status":"ok"}` when the service is running.
It does not call OpenAI.

`POST /v1/listenintent/evaluate` expects JSON like the following.

```json
{
  "level": "advanced",
  "story": "Luc prépare son exposé.\nPersonne ne l’écoute.\nIl se tait.",
  "answer": "Que ressens-tu quand les autres discutent ?"
}
```

Use `beginner` for the text of the chosen difficulty, `intermediate` for a free
description or `advanced` for an exploratory response without advice. A story
must have 3–5 nonempty lines and at most 1200 characters. Answers are limited
to 600 characters. A successful response includes `painPoints` (1–3 French
strings), `feedback` (French text) and `accepted` (boolean). Invalid fields return
422, a missing API key returns 503 and provider or output errors return 502.
The provider request times out after 20 seconds.

Run `npm test` for HTTP tests with a mocked provider and `npm run typecheck`
for strict TypeScript checks. Configure `OTEL_HOST` and `OTEL_SERVICE_NAME`
to export OpenTelemetry request and route spans.
