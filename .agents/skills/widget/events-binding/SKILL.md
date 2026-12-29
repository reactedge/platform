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

| Signal on `window` | Publisher | Consumer | `CustomEvent.detail` |
| --- | --- | --- | --- |
| `reactedge:seller-results` | Seller Finder | Seller Listing | `{ sellers }` |
| `reactedge:request-seller-results` | Seller Listing | Seller Finder | No payload |

Use namespaced `CustomEvent` signals on `window` for page-wide collaboration.
Every listener in that window receives the broadcast. Preserve existing
contracts and use an instance-specific target when only one widget should react.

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
3. **Replay the latest snapshot on the same results signal.** Answer from
   memory without repeating the search. An empty array is a valid result that
   clears stale cards. Keep it distinct from having received no result.
4. **Validate before updating state.** Seller Listing checks for a `CustomEvent`
   and parses `detail` with `resultsSchema` in `src/domain/results.ts`.
   Malformed rows or duplicate IDs leave the last valid listing intact.
   A valid snapshot replaces the list and resets the local filter. Filtering
   stays local and never triggers another search or replay request.

Replay only when a late subscriber needs current state. One-time notifications
such as `game-seen` and `game-hidden` belong to the addressed host instance.
Handle each delivery once without caching or replaying it.

## Ownership and cleanup

- Keep subscriptions and actions in feature state or its [controller hook](../react/SKILL.md).
  A feature model can own publication and replay. Views render state, invoke
  actions and attach refs supplied by the feature.
- Keep shared template files and the entire `src/activity/` folder unchanged.
  Use the ReactEdge activity framework for logging with the correct instance
  and existing consent controls. Activity records are separate from domain signals.
- Register listeners after mount. Remove both request and result listeners
  on teardown or target changes. Ensure repeated mounts cannot duplicate a
  response or let an older cleanup remove a newer binding. Keep SSR free of
  browser access and render the initial waiting state where applicable.

## Verification

Follow the [capability](../capability/SKILL.md) and [test](../test/SKILL.md)
guidance. Test both mount orders, including an immediate reply, a missing peer,
a newer snapshot, a valid empty result and an invalid payload. Check that
replay makes no new service request and receiving a result creates no event
loop. For instance events, check isolation, repeated mounts and unmount cleanup.
Run `validate_structure` and inspect the diff for additions under shared paths.
