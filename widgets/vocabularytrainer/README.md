# Vocabulary Trainer widget

This runtime-shadow widget displays English words and their French
translations. The game size and per-card reveal timer come from
`public/default.json`.

The widget requires the `vocabularytrainerApi` runtime integration. Its
`baseUrl` should point to the vocabulary service. The adapter requests
`GET {baseUrl}/v2/words/random?level=<level>`, which returns one record with
non-empty `english` and `french` strings. Players choose Beginner, Intermediate,
or Advanced before the first card loads. The widget requests another card from
the same level after each non-final answer. Duplicate cards are allowed.

The widget keeps game progress, card flipping, timed reveal, and scoring
locally. It ends the game after the configured number of answered cards and
counts “I knew it” responses as correct. The result shows the selected level
as an achievement. Play again returns to the level picker. If a request fails
or the service returns invalid data, the widget can retry at the current level.
