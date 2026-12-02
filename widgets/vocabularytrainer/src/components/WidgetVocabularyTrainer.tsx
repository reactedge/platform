import type { WidgetConfig } from '../bootstrap/config/Config.ts';
import { useSystemState } from '../state/System/useSystemState.ts';
import { useVocabularyTrainerController } from './WidgetVocabularyTrainer/useVocabularyTrainerController.ts';
import { WidgetVocabularyTrainerView } from './WidgetVocabularyTrainer/View.tsx';

type Props = { config: WidgetConfig };

export function WidgetVocabularyTrainer({ config }: Props) {
    const { vocabularyApiBaseUrl } = useSystemState();
    const screen = useVocabularyTrainerController({
        apiBaseUrl: vocabularyApiBaseUrl,
        game: config.game,
    });

    return <WidgetVocabularyTrainerView title={config.data.title} screen={screen} />;
}
