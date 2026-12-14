# Seller Listing

A standard ReactEdge widget that displays the latest search results and filters them locally. It needs no map, service, API key or Seller Finder instance. Set the heading with `data.title` in `public/default.json`.

## Try the widget

Run `npm run dev --workspace widget-sellerlisting` from the platform root. Open the Vite URL and wait for “Search to see matching traders.” Paste this setup into the browser console.

```js
const traders = [
  {
    id: "p1", name: "Oak Plumbing", category: "Plumbers",
    categories: ["Boilers", "Bathrooms"], distance: 2.4,
    description: "Boiler servicing and bathroom installations.",
    website: "https://example.com/plumbing"
  },
  {
    id: "e1", name: "Bright Electric", category: "Electricians",
    categories: ["Lighting", "Bathrooms"], distance: 3.1,
    description: "Lighting and bathroom wiring."
  },
  {
    id: "e2", name: "Harbour Solar", category: "Electricians",
    categories: ["Solar panels"], distance: null
  }
];

function showSellers(sellers) {
  window.dispatchEvent(new CustomEvent("reactedge:seller-results", {
    detail: { sellers }
  }));
}

showSellers(traders);
```

You should see all three traders and a speciality filter. Run each example separately on the same page.

| Scenario | Console command | Expected result |
| --- | --- | --- |
| No results | `showSellers([])` | “No sellers found.” Previous cards and filters disappear. |
| One result | `showSellers([traders[0]])` | Oak Plumbing, its specialities, distance and website. |
| Several results | `showSellers(traders)` | All three sellers in the supplied order. |
| Filter by speciality | `showSellers(traders)` | Choose **Bathrooms** for Oak Plumbing and Bright Electric. Choose **Electricians** for Bright Electric and Harbour Solar. Choose **All specialities** to restore all three. |

Each valid event replaces the list and resets the selection. Filtering never triggers a search.

## Connect a search publisher

Seller Finder currently keeps results internally. It does not publish this event yet. A host or future search publisher can pass the whole successful Seller Finder result as `detail`. The listing ignores `center`, coordinates and other unused fields.

```js
let latestResult;

function publishResult(result) {
  if (!result) return;
  latestResult = result;
  window.dispatchEvent(new CustomEvent("reactedge:seller-results", {
    detail: result
  }));
}

function replayResult() {
  publishResult(latestResult);
}

window.addEventListener("reactedge:request-seller-results", replayResult);
// After a successful search, call publishResult(result).
// On publisher teardown, call the following.
// window.removeEventListener("reactedge:request-seller-results", replayResult);
```

Following Intent Discovery’s event pattern, each listing subscribes on `window` before requesting a replay on mount. Events reach every listing in that window. Without a publisher handling the request, earlier events are lost. Server rendering shows the waiting state.

Each seller requires a unique string `id`, a `name` and a primary `category`. Optional `categories` adds more speciality names. Matching uses the exact trimmed label. Optional fields include `description`, an HTTP(S) `website` and a nonnegative `distance` in kilometres, as returned by Seller Finder. Missing or null distances are hidden. Invalid links are omitted. Malformed results and duplicate IDs leave the last valid listing intact.

## Verify

Run `npm test --workspace widget-sellerlisting` with Playwright Chromium installed. The tests launch Vite on port 5187 and exercise the browser event binding without a search service.
