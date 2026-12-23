import {createContext, useContext} from "react";
import type {WidgetConfig} from "../../bootstrap/config/Config.ts";

export function createTranslator(dictionary: WidgetConfig["translations"]) {
    return (key: string, value?: string | number) => {
        const text = dictionary && Object.hasOwn(dictionary, key) ? dictionary[key]! : key;
        return value === undefined ? text : text.replaceAll("%1", String(value));
    };
}

type TranslationState = {t: ReturnType<typeof createTranslator>};
export const TranslationContext = createContext<TranslationState | undefined>(undefined);

export function useTranslationState(): TranslationState {
    const state = useContext(TranslationContext);
    if (!state) throw new Error("Missing TranslationStateProvider");
    return state;
}
