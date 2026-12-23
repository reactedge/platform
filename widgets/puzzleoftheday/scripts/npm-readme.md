# @reactedge/puzzleoftheday

The widget fetches one French idiom for the visitor’s local date. The
stylesheet includes the poster background and decorative dividers.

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
The service must allow the site’s origin. For example, a request to
`GET /puzzle?date=2026-12-23` returns the following JSON.

```json
{
  "lines": ["Se mettre sur son", "trente-et-un"],
  "choices": {"A": "To get all dressed up", "B": "To arrive late", "C": "To make a toast"},
  "correct": "A",
  "feedback": "Correct! It means to get all dressed up."
}
```

The browser checks answers locally and requests a new puzzle at midnight.
An optional top-level `translations` dictionary maps exact labels to replacements.

For server rendering, import `WidgetComponent` from `@reactedge/puzzleoftheday/ssr`
and render `<WidgetComponent contract={contract} />`. The preview renders the
title and loading status. Pass `hydrate: true` to `Widget` on the same container.
