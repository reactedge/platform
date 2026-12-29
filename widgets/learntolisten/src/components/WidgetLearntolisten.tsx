import {type WidgetViewConfig, WIDGET_ID} from "../bootstrap/config/Config.ts";
import {TranslationStateProvider} from "../state/Translation/TranslationStateProvider.tsx";
import {Exercise} from "./WidgetLearntolisten/Exercise.tsx";

export function WidgetLearntolisten({config}: {config: WidgetViewConfig}) {
    return (
        <section className={`reactedge-${WIDGET_ID}`} lang="fr">
            <TranslationStateProvider translations={config.translations}>
                <Exercise config={config} />
            </TranslationStateProvider>
        </section>
    );
}
