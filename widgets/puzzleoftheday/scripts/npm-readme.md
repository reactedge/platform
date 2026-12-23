# @reactedge/puzzleoftheday

The widget includes a fixed French word puzzle. It renders the clue and
letter tiles immediately without requesting a puzzle or runtime settings.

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
