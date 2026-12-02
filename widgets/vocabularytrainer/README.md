# Vocabulary Trainer widget

This runtime-shadow widget displays English words and their French
translations. The game size and per-card reveal timer come from
`public/default.json`.

The widget requires the `vocabularytrainerApi` runtime integration. Its
`baseUrl` should point to the vocabulary service. The current adapter expects
`GET {baseUrl}/words` to return a JSON array of records with non-empty
`english` and `french` strings. The service endpoint is a local placeholder
until the service is implemented and deployed.

The UI shuffles records for each game, reveals a card when tapped or when its
configured timer expires, and counts “I knew it” responses as correct. If the
request fails or the service returns invalid data, the widget shows its
service-unavailable state with a retry action.
