# @reactedge/puzzleoftheday

Arrange letter tiles to spell a French word from an English clue. The browser
requests a puzzle for the player's local calendar date and refreshes it at midnight.

```ts
import { Widget } from "@reactedge/puzzleoftheday";
import "@reactedge/puzzleoftheday/styles.css";

const contract = {
  data: { title: "Puzzle of the Day" },
  integration: { requires: ["puzzleofthedayApi"] },
};
const runtime = {
  integrations: { puzzleofthedayApi: { baseUrl: "https://games.example.org" } },
};
Widget({ container: document.getElementById("puzzle")!, contract, bootstrap: {}, runtime });
```

Set `runtime.integrations.puzzleofthedayApi.baseUrl` to your public service URL.
The service must allow the host origin. A request such as
`GET /puzzle?date=2026-07-14` should return one JSON object.

```json
{ "word": "été", "clue": "Summer", "hint": "Both vowels have the same accent." }
```

Words use 3–8 French letters with at least two distinct letters. Keep accents.
Answers are public, so use this for casual play. An optional top-level
`translations` dictionary in the contract maps exact labels to replacements.

For server rendering, import `WidgetComponent` from
`@reactedge/puzzleoftheday/ssr` and render `<WidgetComponent contract={contract} />`.
Pass `hydrate: true` to `Widget` on the same container. The preview waits for
the browser's local date before making a request.
