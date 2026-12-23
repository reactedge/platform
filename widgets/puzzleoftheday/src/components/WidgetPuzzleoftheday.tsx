import type {WidgetConfig} from "../bootstrap/config/Config.ts";
import {TranslationStateProvider} from "../state/Translation/TranslationStateProvider.tsx";
import {PuzzleCard} from "./WidgetPuzzleoftheday/PuzzleCard.tsx";

export function WidgetPuzzleoftheday({config}: {config: WidgetConfig}) {
    return (
        <TranslationStateProvider translations={config.translations}>
            <PuzzleCard config={config} />
        </TranslationStateProvider>
    );
}
