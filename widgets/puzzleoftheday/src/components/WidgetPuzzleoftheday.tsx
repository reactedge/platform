import type {WidgetConfig} from "../bootstrap/config/Config.ts";
import {useLocalDay} from "../hooks/useLocalDay.ts";
import {TranslationStateProvider} from "../state/Translation/TranslationStateProvider.tsx";
import {DailyPuzzle} from "./WidgetPuzzleoftheday/DailyPuzzle.tsx";

export function WidgetPuzzleoftheday({config}: {config: WidgetConfig}) {
    const date = useLocalDay();
    const baseUrl = config.integrations?.puzzleofthedayApi.baseUrl;
    return (
        <TranslationStateProvider translations={config.translations}>
            <DailyPuzzle key={`${baseUrl}:${date}`} title={config.data.title} baseUrl={baseUrl} date={date} />
        </TranslationStateProvider>
    );
}
