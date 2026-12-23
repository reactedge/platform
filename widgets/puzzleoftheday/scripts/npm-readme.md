# @reactedge/puzzleoftheday

The widget cycles through four French idioms, one per local calendar day. Players
can retry until they choose the correct meaning. The stylesheet includes the
background and decorative dividers. No API or runtime settings are required.

```ts
import { Widget } from "@reactedge/puzzleoftheday";
import "@reactedge/puzzleoftheday/styles.css";

const contract = { data: { title: "Puzzle of the Day" } };
Widget({ container: document.getElementById("puzzle")!, contract, bootstrap: {} });
```

An optional top-level `translations` dictionary in the contract maps exact
labels to replacements. For server rendering, import `WidgetComponent` from
`@reactedge/puzzleoftheday/ssr` and render `<WidgetComponent contract={contract} />`.
Pass `hydrate: true` to `Widget` on the same container.

The server preview shows the first idiom. After hydration, the browser selects
the puzzle for its local date and updates the poster at midnight.
