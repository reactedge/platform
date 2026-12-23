# Puzzle of the Day

The café poster asks visitors to choose the meaning of a French idiom. It
fetches one puzzle for the visitor’s local calendar date and checks the
answer in the browser. At midnight it clears the selection and requests
the next puzzle. Visitors can retry a failed request.

## Run locally

1. Run `npm ci` and `npm start` in [widgets-api/puzzleoftheday](../../widgets-api/puzzleoftheday/README.md).
2. From the platform root, use `mise run configure` or the control panel to
   set `PUZZLEOFTHEDAY_API_BASE_URL` (default `http://localhost:8101`).
3. Run `npm run dev` in this directory and open `http://localhost:5173`.
   If the preview uses another origin, add it to the API's `FRONTEND_URL`.

The four idioms repeat from 23 December 2026. Edit the
[API puzzle list](../../widgets-api/puzzleoftheday/src/model/puzzle.ts) and
restart the service to change them. The title and optional translations
live in `public/default.json`. See the [package guide](scripts/npm-readme.md)
for mounting and server rendering.

## Checks

From the platform root run `mise run widget-test -- puzzleoftheday` for browser tests.
From this directory run `npm run lint`, `npm run build`, `npm run test:package`
and `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/*.test.ts`.
