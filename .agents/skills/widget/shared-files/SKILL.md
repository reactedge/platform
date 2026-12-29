---
name: shared-files
description: When files are shared across the widgets, the are not places where custom widget behaviours should be placed
---

## Ownership and cleanup

- Keep shared template files and the entire `src/activity/` folder unchanged.
  Use the ReactEdge activity framework for logging with the correct instance
  and existing consent controls. Activity records are separate from domain signals.