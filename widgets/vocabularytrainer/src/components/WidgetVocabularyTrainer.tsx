import type { WidgetConfig } from '../bootstrap/config/Config.ts';
import { useSystemState } from '../state/System/useSystemState.ts';
import { useVocabularyTrainerController } from '../hooks/domain/useVocabularyTrainerController.ts';
import { GameSummary } from './WidgetVocabularyTrainer/GameSummary.tsx';
import { LevelSelection } from './WidgetVocabularyTrainer/LevelSelection.tsx';
import { LoadingState } from './WidgetVocabularyTrainer/LoadingState.tsx';
import { PlayingContent } from './WidgetVocabularyTrainer/PlayingContent.tsx';
import { ServiceUnavailable } from './WidgetVocabularyTrainer/ServiceUnavailable.tsx';

type Props = { config: WidgetConfig };

export function WidgetVocabularyTrainer({ config }: Props) {
    const { vocabularyApiBaseUrl } = useSystemState();
    const title = config.data.title.replace(
        '%cardsPerGame%',
        String(config.game.cardsPerGame),
    );
    const screen = useVocabularyTrainerController({
        apiBaseUrl: vocabularyApiBaseUrl,
        game: config.game,
    });

    return (
        <section aria-label={title} className="reactedge-vocabularytrainer vocabularytrainer">
            {screen.kind === 'loading' ? (
                <LoadingState title={title} description={config.data.description} level={screen.level} />
            ) : (
                <header className="vocabularytrainer__header">
                    <h2>{title}</h2>
                    {config.data.description && <p>{config.data.description}</p>}
                </header>
            )}
            {screen.kind === 'select-level' && <LevelSelection onSelectLevel={screen.onSelectLevel} />}
            {screen.kind === 'unavailable' && (
                <ServiceUnavailable onRetry={screen.onRetry} />
            )}
            {screen.kind === 'complete' && (
                <GameSummary
                    correct={screen.correct}
                    level={screen.level}
                    total={screen.total}
                    onRestart={screen.onRestart}
                />
            )}
            {screen.kind === 'playing' && <PlayingContent screen={screen} />}
        </section>
    );
}
