---
name: events-binding
description: Bind host events and cross-widget signals to ReactEdge widget behaviour. Use when adding, moving or reviewing subscriptions, instance routing, activity logging or listener cleanup.
---

# Widget event binding

Read the widget's capability and integration contracts first. Check the event
name, target, payload and instance scope against the sender. Reuse the existing
transport. Keep ordinary JSX interactions such as button clicks local to the UI.

## Ownership

Put custom subscriptions, event interpretation and resulting actions in the
owning feature under `src/state/<Feature>/`. Use the existing state provider
or a small binding function when the event requires no persistent state.
React views render state and attach refs or callbacks supplied by the feature.
Keep listener registration and activity logging out of presentation components.

For example, a game visibility binding can expose a React 19 callback ref
that returns a cleanup function. The view attaches the ref to its existing
element. The binding resolves the host, listens for `game-seen` and
`game-hidden`, and records each notification once. A widget that only logs
visibility needs no additional context or state machine.

## Shared files

Treat the entire `src/activity/` folder as shared infrastructure. Do not add
widget-specific files there or change the activity provider, context or hooks.
Leave canonical API entry points, mount code and other shared template files
unchanged. Check the variant template and `WidgetStructureValidator` when unsure.
The validator does not check every file added to a shared folder.

## Lifecycle

- Subscribe after mount. Keep browser access out of server rendering.
- Scope each listener to its intended instance. For host-only events, ignore
  events that bubble from descendants. Validate any payload before using it.
- Release subscriptions on target changes and unmount. If a mount replaces
  another on the same host, cleanup from the older mount must leave the new
  listener intact.
- For activity records, use the ReactEdge activity framework with the correct
  instance identity. Preserve existing consent controls.

## Verification

Follow the [capability](../capability/SKILL.md) and [test](../test/SKILL.md)
guidance. Dispatch the real event on its contract target and verify the
observable outcome. Check isolation between instances, one response per event
after repeated mounting, and no response after unmount. Run `validate_structure`
and inspect the diff for changes or additions under shared paths.
