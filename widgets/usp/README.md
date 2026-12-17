# ReactEdge USP widget

The USP widget highlights a store’s unique selling points, such as free
delivery, secure payment and easy returns. It shows one benefit at a time
in the same carousel at every viewport width.

## Configure the carousel

Start with [the default contract](public/default.json).

- `data.slides` lists 1–6 benefits in display order. Each slide needs
  `text` (1–80 characters) and can include a `heading` (1–30 characters).
- `settings.timer` sets the interval between slides in milliseconds
  (1,000–60,000, default 5,000).
- `settings.theme` selects `light` (default), `dark` or `promo`.
- `translations` supplies optional labels for the carousel controls and
  slide position. See [the French example](public/fr.json).

Rotation pauses while focus is inside the widget. Using either arrow
stops automatic rotation until the widget mounts again.
