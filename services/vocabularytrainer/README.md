# Vocabulary Trainer service

An Express and TypeScript service that supplies one random English/French word
pair per request. The implementation follows the service structure used by
CMSBlock and ListingRecord. The Operational Intelligence scaffold operation
reported creating `vocabularytrainer/`, but its output did not appear in the
repository or checked workspace locations; this service was implemented locally
after authorization from the coordinating agent.

## Run locally

```bash
npm --prefix services/vocabularytrainer ci
npm --prefix services/vocabularytrainer start
```

The service listens on `http://127.0.0.1:8000` by default. `PORT` changes the
port. `FRONTEND_URL` is a comma-separated list of allowed browser origins;
`OTEL_HOST` and `OTEL_SERVICE_NAME` configure OpenTelemetry export.

## Word data

The default data file is
`services/vocabularytrainer/cdn/vocabularytrainer/words.v1.json`. Set
`VOCABULARYTRAINER_WORDS_FILE` to an absolute file path or a path relative to
the service directory to use another JSON file. The file must be a non-empty
JSON array; every record must contain non-empty string properties `english`
and `french`. The service validates the complete file on each request and
selects one entry uniformly at random. File edits are therefore picked up on
the next request without restarting the service. Keep the file available and
valid; unreadable, malformed, structurally invalid, or empty data returns HTTP
503 with an `error.code` of `unreadable`, `invalid`, or `empty`.

## API

| Method | Path | Result |
| --- | --- | --- |
| GET | `/status` | `{ "status": "ok" }` |
| GET | `/words/random` | One `{ "english": string, "french": string }` record |
| GET | `/v2/words/random?level=beginner` | One word pair from the requested difficulty pool in `words.v2.json` |

The v2 route requires `beginner`, `intermediate`, or `advanced`. Missing or
invalid values return HTTP 400 with `error.code` set to `invalid_level`.
Beginner uses frequency ranks 1–250, Intermediate uses ranks 1–600, and
Advanced uses the entire file. Rank 1 is the most frequent word.

The widget uses the same level for every card request within a game and handles
card flipping, timing, answer choices, scoring, and the completion achievement.

## Checks

```bash
npm --prefix services/vocabularytrainer run typecheck
npm --prefix services/vocabularytrainer test
```

Run `mise run complexity -- vocabularytrainer` for the platform Lizard check.
For a startup check, run the service and request
`http://127.0.0.1:8000/words/random`.
