import {useActivityContext} from "../activity/Context/useActivityContext.ts";
import {readWidgetConfig} from "./config/Config.ts";
import {WidgetConfigSchema} from "./config/ConfigSchema.ts";
import {WidgetLearntolisten} from "../components/WidgetLearntolisten.tsx";
import {TranslationStateProvider} from "../state/Translation/TranslationStateProvider.tsx";
import {ConfigurationError} from "./WidgetWrapper/ConfigurationError.tsx";

type Props = {contract: unknown; runtime: unknown; bootstrap?: unknown};

export default function WidgetWrapper({contract, runtime}: Props) {
    const activity = useActivityContext();
    let config;
    try {
        config = readWidgetConfig(contract, runtime, activity);
    } catch {
        // Keep the contract's dictionary available when only the runtime failed.
    }

    return config ? <WidgetLearntolisten config={config} /> : (
        <TranslationStateProvider translations={WidgetConfigSchema.safeParse(contract).data?.translations ?? {}}>
            <ConfigurationError />
        </TranslationStateProvider>
    );
}
