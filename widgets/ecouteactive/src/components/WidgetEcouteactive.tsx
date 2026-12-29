import {type WidgetViewConfig, WIDGET_ID} from "../bootstrap/config/Config.ts";
import {TranslationStateProvider} from "../state/Translation/TranslationStateProvider.tsx";
import {Exercise} from "./WidgetEcouteactive/Exercise.tsx";

export function WidgetEcouteactive({config}: {config: WidgetViewConfig}) {
    return (
        <section className={`reactedge-${WIDGET_ID}`} lang="fr">
            <TranslationStateProvider translations={config.translations}>
                <Exercise config={config} />
            </TranslationStateProvider>
        </section>
    );
}
