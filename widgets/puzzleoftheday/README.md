# Puzzle of the Day

Run `npm run dev` in this directory to preview the Café French idiom poster.
The widget uses the supplied beret and parchment background. The idiom and
choices are live text, so players can select a meaning by touch, mouse or keyboard.

The fixed example is **Se mettre sur son trente-et-un**. A (“To get all dressed up”)
is correct. B and C invite another attempt. Reloading starts over. The widget
requires no API, runtime file or storage.

Edit `public/default.json` for the title and optional translations. The quiz
lives in `src/components/WidgetPuzzleoftheday/PuzzleCard.tsx`. See the
[package guide](scripts/npm-readme.md) for mounting and SSR examples.

From the platform root run `mise run widget-test -- puzzleoftheday` for browser tests.
From this directory run `npm run lint`, `npm run build`, `npm run test:package`
and `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/*.test.ts`.
