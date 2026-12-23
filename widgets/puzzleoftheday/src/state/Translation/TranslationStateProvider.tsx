import {type ReactNode, useMemo} from "react";
import type {WidgetConfig} from "../../bootstrap/config/Config.ts";
import {createTranslator, TranslationContext} from "./useTranslationState.ts";

type Props = {children: ReactNode; translations: WidgetConfig["translations"]};

export function TranslationStateProvider({children, translations}: Props) {
    const state = useMemo(() => ({t: createTranslator(translations)}), [translations]);
    return <TranslationContext.Provider value={state}>{children}</TranslationContext.Provider>;
}
