---
name: widget-react
description: React component structure, JSX, props, hooks, controllers and local state in ReactEdge widgets.
---

# Widget React

- Hook placement: Put feature hooks (controllers and domain, infrastructure, or UI behavior) under
  `src/hooks/`, organized by responsibility or feature. Do not place hook files under
  `src/components/` or a component's child-component folder. Hooks that expose state owned by a
  provider may stay beside that provider under `src/state/`.

### React component structure:
- Single JSX tree: Each React component should return one JSX tree. Render mutually exclusive states
  through conditional children inside that tree instead of multiple early returns containing JSX.
- Child components: Do not keep local subcomponent functions inside a React component file. When a component contains multiple JSX-producing subfunctions or distinct UI sections, extract each section into a child React component in its own `.tsx` file, render it as `<Child />`, and pass its inputs as props. Place those files in a folder named after the parent React component, alongside the parent component file. For example, `SearchPanel.tsx` can render `SearchPanel/ConnectorFilter.tsx`; for `WidgetVocabularyTrainerView`, place its child components under `WidgetVocabularyTrainerView/` beside `WidgetVocabularyTrainerView.tsx`. Keep non-visual helpers (for example, formatting or data transformation functions) as ordinary functions rather than components.
- JSX size: Keep the JSX returned by each React component to 30 lines or fewer. Extract focused child components when a component's JSX would exceed this limit.
- JSX line width: Target 60–150 characters per substantive JSX line, counting indentation, and never exceed 150. Do not put multiple elements on one line to save vertical space; break attributes and children into readable lines. Short tags and short labels may be shorter; do not pad them to meet the target.
- props drills: When forwarding a callback or event handler through a React component tree, pass
  it through at most two React components from its owner to the component that
  invokes it. If the path would exceed two components, first consider moving the handler owner closer to its consumer.
  Use a widget-scoped context when state or actions are genuinely shared by multiple descendants, not solely to satisfy this limit.
  Do not introduce a global context or package for this purpose.

- props structure: use no more than six top-level props per component.
  When related values need to travel together, group them into a typed object by purpose.
  Avoid arbitrary bags that combine unrelated concerns, and do not use grouping to hide excessive handler forwarding.

- feature controller: Keep a React component focused on rendering. Extract orchestration into a
  feature-scoped controller hook when the component owns multiple related state transitions or
  effects, such as service loading/retry plus a game/session lifecycle, timers, and response
  handling. A useful signal is that understanding the component requires following effects,
  callbacks, and conditional screen branches in addition to its JSX.
  The controller owns that feature's state, lifecycle effects, and action handlers, then returns
  a typed view model containing only the data and actions the UI needs. Prefer a discriminated
  `screen` or `status` union when the UI has mutually exclusive loading, error, active, and
  completed states; this keeps impossible combinations out of the view.
  Keep the widget component as a small composition point that calls the controller and renders
  the view. Place the controller under `src/hooks/` in the appropriate feature/responsibility
  folder. If the controller itself starts combining
  distinct lifecycles, split those into focused feature hooks and compose them in the controller.
  Do not create a controller merely to move JSX, duplicate state ownership, or collect unrelated
  widget concerns into one catch-all object. Keep the view model scoped to the feature and do not
  use it to hide excessive prop drilling.

- destructured parameters: destructure controller result, then use those names directly.
  Avoid keeping the whole result under a generic variable such as `controller` throughout the render.

- Derive the root class from the canonical config constant with `className={\`reactedge-${WIDGET_ID}\`}`. Do not repeat the widget ID in JSX. Reuse shared presentation components and pass through any page bootstrap the view requires.

### state
- scope-state context: Use Intent Discovery's local state pattern as an example: `widgets/intentdiscovery/src/state/Intent/IntentStateProvider.tsx` owns the
  state and `widgets/intentdiscovery/src/state/Intent/useIntentState.ts` gives descendants access through a widget-local hook.
  Follow its ownership and local-access pattern, not necessarily its single-context shape. Keep context providers as close as practical to the descendants that share the
  value.
  Avoid combining frequently changing state and stable actions in one broad context when splitting them or keeping values stable would reduce unnecessary renders.
  Register a shared event listener at the provider or feature boundary rather than independently in every consumer.
