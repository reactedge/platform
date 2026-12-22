---
name: translations
description: Use when adding, changing or testing translated ReactEdge widget content in the browser, SSR or npm preview.
---

# Widget translations

## Dictionary

- Use the public contract's top-level `translations` dictionary. Map exact source strings to translated strings, for example `{"Send": "Envoyer"}`. Keep source copy and dictionary keys in sync, including punctuation.
- Read the dictionary from the resolved [configuration](../config/SKILL.md). Fall back to the source string when the dictionary or key is absent. Preserve existing placeholder conventions.
- Translate displayed copy, including contract labels, accessible names, validation messages, loading, success and error states. Preserve field names, option values, identifiers, URLs and submitted data.

## React integration

- Follow USP's `src/state/Translation/` pattern. Create a widget-scoped `TranslationStateProvider` that memoises `createTranslator(translations)` with `[translations]` and exposes `{t}`.
- Wrap each rendering path once at the nearest common boundary for translated content. Cover browser mounting, configuration error views, [SSR](../ssr/SKILL.md) and the [npm preview](../npm/SKILL.md). Reuse the same provider when paths share a tree.
- Call `const {t} = useTranslationState()` in consuming components. Keep translator creation in the provider and avoid passing `t` through props.
- Resolve translations during rendering so the first HTML is localised without effects, browser APIs or runtime services.

## Verification

- Use a partial dictionary. Assert translated copy and an untranslated fallback in both `renderHtml(contract)` and the packaged `WidgetComponent`. Check expected text explicitly because both paths can agree on untranslated HTML.
- In [browser tests](../test/SKILL.md), exercise translated interactive states and confirm that technical values and submission payloads remain unchanged. Check the original copy with no dictionary.
