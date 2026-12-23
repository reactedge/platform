import {puzzleForDay} from "../domain/daily.ts";
import {useLocalDay} from "../hooks/useLocalDay.ts";
import type {WidgetConfig} from "../bootstrap/config/Config.ts";
import {TranslationStateProvider} from "../state/Translation/TranslationStateProvider.tsx";
import {PuzzleCard} from "./WidgetPuzzleoftheday/PuzzleCard.tsx";

export function WidgetPuzzleoftheday({config}: {config: WidgetConfig}) {
    const day = useLocalDay();
    return (
        <TranslationStateProvider translations={config.translations}>
            <PuzzleCard key={day} title={config.data.title} puzzle={puzzleForDay(day)} />
        </TranslationStateProvider>
    );
}
