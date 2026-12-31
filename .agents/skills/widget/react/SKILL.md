---
name: react
description: Use when creating, changing or reviewing ReactEdge widget components, JSX, props, custom hooks, hook return values, controllers or local state.
---

# Widget React

When implementing or modifying widget translations, follow [translations](../translations/SKILL.md).

## Hooks

Put feature hooks under `src/hooks/`, organised by responsibility or feature.
When hooks span multiple domains, use a separate folder for each domain.

- Apply the six-value limit to custom hook returns, including controller hooks.
  Count top-level object properties or tuple entries, even if a caller destructures only some of them.
- Group related data and actions by responsibility. For example, return a typed
  `story` object with the current story, its index and the action to advance it.
  Keep retry identifiers, request handles and other internal state private.
- If the result still needs more than six values, split independent responsibilities
  into smaller hooks. Avoid wrapping unrelated values in one object to meet the limit.
- When reviewing a hook, check its return shape and the components that consume it.

## Props

- Use at most six top-level props per component. Group related values by purpose in a typed object.
  Keep unrelated concerns separate and avoid using grouped props to hide excessive handler forwarding.
- Pass a callback or event handler through at most two components between its owner and the component
  that invokes it. For longer paths, first consider moving the owner closer to the consumer.
- Use widget-scoped context when multiple descendants genuinely share state or actions.
  Avoid introducing context just to meet the forwarding limit. Do not introduce a global context
  or package for this purpose.

## Controller

- Keep components small and focused on rendering. Extract a feature-scoped controller hook when a component
  coordinates several related state transitions or effects, such as service loading, retries and
  response handling. A useful sign is having to trace effects, callbacks
  and conditional screen branches to understand the JSX.
- Let the controller own the feature's state, lifecycle effects and action handlers. Return a typed
  view model containing only the data and actions the UI needs. Prefer a discriminated `screen` or
  `status` union for mutually exclusive loading, error, active and completed states.
- Call the controller, destructure its result and use those names directly when rendering the view.
- Avoid creating a controller just to move JSX, duplicate state ownership or collect unrelated
  concerns. Keep the view model scoped to the feature and avoid using it to hide prop drilling.

## Component structure & JSX

- Return one JSX tree per component. Render mutually exclusive states through conditional children
  within that tree.
- Keep child components in separate `.tsx` files. Extract each JSX-producing subfunction or distinct
  UI section into a child component, render it as `<Child />` and pass its inputs as props.
  Keep non-visual helpers such as formatting and data transformations as ordinary functions.
- Place child files in a folder named after the parent component, alongside the parent file.
  For example, place children of `WidgetVocabularyTrainerView.tsx` in the adjacent
  `WidgetVocabularyTrainerView/` folder.
- Limit each component's returned JSX to 30 lines. Extract focused child components when needed.
- Aim for 60–150 characters per substantive JSX line, including indentation. Never exceed 150.
  Break attributes and children into readable lines. Avoid packing multiple elements onto one line
  or padding short tags and labels to meet the target.
- Derive the root class from the canonical config constant with ``className={`reactedge-${WIDGET_ID}`}``.
  Do not repeat the widget ID in JSX. Reuse shared presentation components and pass through any
  page bootstrap the view requires.

## State & Context

- Follow Intent Discovery's local state ownership and access pattern.
  `widgets/intentdiscovery/src/state/Intent/IntentStateProvider.tsx` owns the state and
  `widgets/intentdiscovery/src/state/Intent/useIntentState.ts` gives descendants access through
  a widget-local hook.
- Keep providers close to the descendants that share their values. Split frequently changing state
  from stable actions or stabilise values when doing so reduces unnecessary renders.
- Register shared event listeners once at the provider or feature boundary. Avoid registering
  them independently in every consumer.
