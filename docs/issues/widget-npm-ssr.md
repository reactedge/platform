# Widget npm and SSR follow-ups

## Café release coordination

Café uses USP, MegaMenu, CategoryFAQ, ContactUs, SellerFinder and VocabularyTrainer. SellerListing is outside this application’s dependency list.

The SSR migration branch requires registry releases before a frozen install can succeed. Check the registry for each exact candidate, then regenerate and commit the frontend pnpm lockfile. Respect the project's release-age policy. Run a clean build and the route suite in the real site. Tarball tests alone cannot close this item.

## Client root lifecycle

Café’s WidgetHost disconnects its observer on cleanup. The imperative widget API returns no disposer. Check repeated navigation and variant switches for retained roots, subscriptions and listeners before designing a common teardown API. Preserve the existing mount contract in this rollout.

## Runtime types

SellerFinder and VocabularyTrainer expose integration-specific runtime requirements. Check assignability against the generic host interface across widgets before standardising types. Keep required configuration visible and test existing consumers before changing the public surface.

## Bundle size

Measure production route chunks for shared code between the root and preview entries. Separate imports alone do not prove tree shaking or deferred loading. Evaluate lazy mounting independently of the SSR migration.
