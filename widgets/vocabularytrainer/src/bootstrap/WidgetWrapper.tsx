import { useActivityContext } from '../activity/Context/useActivityContext.ts';
import { WidgetVocabularyTrainer } from '../components/WidgetVocabularyTrainer.tsx';
import { readWidgetConfig } from './config/Config.ts';
import { SystemStateProvider } from '../state/System/SystemStateProvider.tsx';

type Props = {
    contract: unknown;
    runtime: unknown;
};

export default function WidgetWrapper({ contract, runtime }: Props) {
    const config = readWidgetConfig(contract, runtime, useActivityContext());

    return (
        <SystemStateProvider config={config}>
            <WidgetVocabularyTrainer config={config} />
        </SystemStateProvider>
    );
}
