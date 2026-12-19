---
name: widget-capability
description: Define theme-independent descriptions and use cases in a ReactEdge widget’s capability.json.
---

# Widget capabilities

- Define the promised behaviour in `capability.json` before implementing changes.
- Write the `description` as a short summary of what visitors or integrators can do. Keep it accurate across themes, layouts and sample data. Name an integration only when it defines the feature, as in Google Reviews.
- Write each `useCases` entry as a unique, self-contained sentence on one line. Name the feature, any relevant condition and the observable outcome for the visitor or host.
- Keep functional requirements and acceptance criteria consistent across themes. Make accessibility and responsive behaviour explicit. Leave theme names, sample industries, fixture filenames, exact widths, CSS and provider internals out of the use cases.
- Follow the shared rule for [observable outcomes](../widget-common/SKILL.md#observable-outcomes). Hooks and helpers need no entries.
