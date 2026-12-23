# Puzzle of the Day

Run `npm run dev` in this directory to preview the Café French idiom poster.
The widget uses the supplied beret and parchment background. The idiom and
choices are live text, so players can select a meaning by touch, mouse or keyboard.

The widget cycles through four built-in puzzles. The first cycle uses
these local calendar dates. The sequence repeats from 27 December.
An open poster changes at local midnight and clears the previous answer.
Reloading starts the same day's puzzle over, without an API or saved state.

| December 2026 | French idiom | Correct choice |
| --- | --- | --- |
| 23 | Se mettre sur son trente-et-un | A. To get all dressed up |
| 24 | Donner sa langue au chat | B. To give up guessing |
| 25 | Avoir le cœur sur la main | C. To be generous |
| 26 | Tomber dans les pommes | B. To faint |

Edit `src/domain/daily.ts` to change the puzzles, and `public/default.json` for
the title or translations. See the [package guide](scripts/npm-readme.md)
for mounting and SSR examples.

From the platform root run `mise run widget-test -- puzzleoftheday` for browser tests.
From this directory run `npm run lint`, `npm run build`, `npm run test:package`
and `TSX_TSCONFIG_PATH=tsconfig.app.json node --import tsx --test tests/*.test.ts`.
