# Widget npm and SSR follow-ups

## Café release coordination

Café uses USP, MegaMenu, CategoryFAQ, ContactUs, SellerFinder and VocabularyTrainer. SellerListing is outside this application’s dependency list.

The SSR migration branch requires registry releases before a frozen install can succeed. Check the registry for each exact candidate, then regenerate and commit the frontend pnpm lockfile. Respect the project's release-age policy. Run a clean build and the route suite in the real site. Tarball tests alone cannot close this item.

## Client root lifecycle

Café’s WidgetHost disconnects its observer on cleanup. The imperative widget API returns no disposer. Check repeated navigation and variant switches for retained roots, subscriptions and listeners before designing a common teardown API. Preserve the existing mount contract in this rollout.

## Runtime types

[SellerFinder PR #12](https://github.com/reactedge/widget-sellerfinder/pull/12#pullrequestreview-6394730844) keeps the required runtime generic (`runtime: unknown`). Google Maps configuration is still validated at runtime. Review typed integration requirements across the widget family, including VocabularyTrainer, before exposing widget-specific runtime types. Test generic host assignability, missing configuration and existing consumers.

[Vocabulary Trainer PR #4](https://github.com/reactedge/widget-vocabularytrainer/pull/4) also keeps `runtime: unknown` required. The interactive widget validates `integrations.vocabularytrainerApi.baseUrl` with Zod. The preview needs no runtime. Defer a typed runtime interface until a shared approach covers both widgets. Test valid, missing and malformed URLs and preserve the ability to render previews without a service.

## Widget identifier and SSR dependencies

SellerFinder retains the standard `WIDGET_ID` export in `src/bootstrap/config/Config.ts`. Importing that identifier also includes schema initialisation and Zod in the 0.0.11 candidate SSR output. In the same local build, `dist/npm/ssr.js` measured 1,213 bytes with a separate identifier module and 117,768 bytes with the standard import (28.51 kB gzip). These are package measurements. Measure the final Next.js route chunks separately.

Vocabulary Trainer 0.0.7 showed the same effect. Its SSR file increased from 1,513 bytes to 112,526 bytes (27.37 kB gzip) when importing the identifier from Config. Check the impact on the final consumer before rolling out a different convention.

Evaluate a shared convention for exposing widget identifiers without importing validation code. Preserve the existing Config export and CSS namespace, test SSR and client builds, and update the template and widget guidance together if a change is justified.

## Bundle size

Measure production route chunks for shared code between the root and preview entries. Separate imports alone do not prove tree shaking or deferred loading. Evaluate lazy mounting independently of the SSR migration.
