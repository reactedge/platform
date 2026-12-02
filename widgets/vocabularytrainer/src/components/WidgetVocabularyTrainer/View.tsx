import type { VocabularyTrainerScreen } from '../../types/vocabularyTrainerScreen.ts';
import { Card } from './Card.tsx';
import { GameProgress } from './GameProgress.tsx';
import { GameSummary } from './GameSummary.tsx';
import { LoadingState } from './LoadingState.tsx';
import { ResponseChoices } from './ResponseChoices.tsx';
import { ServiceUnavailable } from './ServiceUnavailable.tsx';

type Props = {
    readonly title: string;
    readonly screen: VocabularyTrainerScreen;
};

export function WidgetVocabularyTrainerView({ title, screen }: Props) {
    return (
        <section aria-label={title} className="vocabularytrainer">
            <header className="vocabularytrainer__header">
                <h2>{title}</h2>
                <p>Build your French vocabulary, one word at a time.</p>
            </header>
            <ScreenContent screen={screen} />
        </section>
    );
}

function ScreenContent({ screen }: { readonly screen: VocabularyTrainerScreen }) {
    return (
        <>
            {screen.kind === 'loading' && <LoadingState />}
            {screen.kind === 'unavailable' && (
                <ServiceUnavailable onRetry={screen.onRetry} />
            )}
            {screen.kind === 'complete' && (
                <GameSummary
                    correct={screen.correct}
                    total={screen.total}
                    onRestart={screen.onRestart}
                />
            )}
            {screen.kind === 'playing' && <PlayingScreen screen={screen} />}
        </>
    );
}

function PlayingScreen({
    screen,
}: {
    readonly screen: Extract<VocabularyTrainerScreen, { kind: 'playing' }>;
}) {
    return (
        <>
            <GameProgress
                current={screen.current}
                total={screen.total}
                correct={screen.correct}
                secondsLeft={screen.revealed ? null : screen.secondsLeft}
            />
            <Card word={screen.word} revealed={screen.revealed} onFlip={screen.onFlip} />
            {screen.revealed && (
                <ResponseChoices
                    onKnown={screen.onKnown}
                    onLearning={screen.onLearning}
                />
            )}
        </>
    );
}
