# Puzzle of the Day

Run the [puzzle service](../../widgets-api/puzzleoftheday/README.md) on port 8101.
From the platform root use `mise run configure` to set the service URL, then
run `npm run dev` in this directory. Open the Vite URL on localhost.

Edit `public/default.json` to change the title or translations. The widget
requests one word per local date. The browser remembers a win for the day
when local storage is available. If the service fails, players can retry.

See the [package guide](scripts/npm-readme.md) for the runtime, response and SSR examples.

From the platform root run `mise run widget-test -- puzzleoftheday` for browser tests.
From this directory run `npm run lint`, `npm run build`, `npm run test:package`
and `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/*.test.ts`.
