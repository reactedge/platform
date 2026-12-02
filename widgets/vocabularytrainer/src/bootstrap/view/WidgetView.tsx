import { readWidgetConfig } from '../config/Config.ts';
import { WidgetVocabularyTrainer } from '../../components/WidgetVocabularyTrainer.tsx';
import { SystemStateProvider } from '../../state/System/SystemStateProvider.tsx';

type Props = {
    contract: unknown;
    runtime: unknown;
};

export function WidgetView({ contract, runtime }: Props) {
    const config = readWidgetConfig(contract, runtime);
    return (
        <SystemStateProvider config={config}>
            <WidgetVocabularyTrainer config={config} />
        </SystemStateProvider>
    );
}
