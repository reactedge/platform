import {createContext, useContext} from "react";

export const TranslationContext = createContext({t: (source: string) => source});

export function useTranslationState() {
    return useContext(TranslationContext);
}
