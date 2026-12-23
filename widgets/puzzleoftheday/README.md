# Puzzle of the Day

Run `npm run dev` in this directory to preview the widget. The built-in
example asks for the French word for “Boat” (BATEAU). It runs without a
puzzle service, runtime file or store configuration.

Edit `public/default.json` to change the title or translations. The sample
in `src/domain/daily.ts` stays the same each day. The browser remembers
completion until local midnight when storage is available.

See the [package guide](scripts/npm-readme.md) for mounting and SSR examples.

From the platform root run `mise run widget-test -- puzzleoftheday` for browser tests.
From this directory run `npm run lint`, `npm run build`, `npm run test:package`
and `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/*.test.ts`.
