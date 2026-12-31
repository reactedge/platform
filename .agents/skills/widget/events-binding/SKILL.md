---
name: events-binding
description: Design and review ReactEdge host events and cross-widget signals using the Seller Finder and Seller Listing pattern. Covers publishing, subscribing, replaying state, routing and cleanup.
---

# Widget event binding

Use Seller Finder and Seller Listing as the reference for widgets that share
state. Each widget works independently. They exchange data through a documented
event contract without importing each other or reaching into another widget's DOM.

## Start with the contract

Read both `capability.json` files and check the actual sender and receiver.
Declare each signal in the sender's `signals.emits` and the receiver's
`signals.consumes`. Agree on the target, event name, `detail` shape, audience
and what happens when either widget mounts first.

Use lowercase words separated by dashes (kebab-case) for new host events,
cross-widget signals and journey events. For example, use `form-visited`,
`form-started` and `form-submitted`. For namespaced signals, keep the prefix
and apply kebab-case after the colon, as in `reactedge:seller-results`.
Use the same spelling in capabilities, publishers, listeners and tests.

| Signal on `window` | Publisher | Consumer | `CustomEvent.detail` |
| --- | --- | --- | --- |
| `reactedge:seller-results` | Seller Finder | Seller Listing | `{ sellers }` |
| `reactedge:request-seller-results` | Seller Listing | Seller Finder | No payload |

Use namespaced `CustomEvent` signals on `window` for page-wide collaboration.
Every listener in that window receives the broadcast. Preserve existing
contracts and use an instance-specific target when only one widget should react.

## Listen for incoming events

Receive each host event or cross-widget signal with `addEventListener` on the
target specified by its contract. Use `window` for page-wide broadcasts and
the widget's mount element for events addressed to that instance.

Register the listener once at the provider or feature boundary. In React,
remove it during cleanup using the same target, event name and handler.
Intent Discovery's `widgets/intentdiscovery/src/state/Intent/IntentStateProvider.tsx`
uses this pattern inside `useEffect` for `reactedge:intent`.

```ts
window.addEventListener("reactedge:intent", handler);

return () => {
    window.removeEventListener("reactedge:intent", handler);
};
```

## Publish and replay state

1. **Keep one publisher per mounted producer.** In Seller Finder,
   `src/hooks/useSellerSearch.ts` creates a stable `SellerResultsPublisher`
   from `src/Model/SellerResultsPublisher.ts`. After a successful search it
   saves and publishes the latest sellers, even when its own listing is hidden.
   A failed search leaves the previous result intact.
2. **Subscribe before requesting.** In Seller Listing,
   `src/hooks/useSellerResults.ts` registers its results listener in an effect,
   then requests the latest results. The reply can arrive synchronously.
   If no results exist yet, the publisher stays silent and the listing waits
   for the next successful search.