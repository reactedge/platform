---
name: widget-common
description: Shared ReactEdge widget guidance for defining outcomes, checking runtime integrations, validating adapted widgets and preserving package compatibility.
---

# Shared widget guidance

## Observable outcomes

Give each distinct observable outcome its own use case.

## Runtime integrations

Read the consuming widget’s contract and runtime schema. Match the names in `integration.requires` to the entries in `integrations` and check the fields the widget reads.

## Widget structure

Validate the widget structure with the MCP widget validator after adapting the widget.

## Package compatibility

Preserve existing JavaScript imports and named exports, including `WidgetComponent` where already exposed.
