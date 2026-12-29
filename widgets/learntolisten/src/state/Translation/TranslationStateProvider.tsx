import {type ReactNode, useMemo} from "react";
import {TranslationContext} from "./useTranslationState.ts";

type Dictionary = Record<string, string>;

function createTranslator(translations: Dictionary) {
    return (source: string) => translations[source] ?? source;
}

export function TranslationStateProvider({translations, children}: {translations: Dictionary; children: ReactNode}) {
    const value = useMemo(() => ({t: createTranslator(translations)}), [translations]);
    return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>;
}
