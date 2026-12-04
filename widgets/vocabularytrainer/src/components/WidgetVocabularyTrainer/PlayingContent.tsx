import type { VocabularyTrainerScreen } from '../../types/vocabularyTrainerScreen.ts';
import { Card } from './Card.tsx';
import { GameProgress } from './GameProgress.tsx';
import { ResponseChoices } from './ResponseChoices.tsx';

type Props = {
    readonly screen: Extract<VocabularyTrainerScreen, { kind: 'playing' }>;
};

export function PlayingContent({ screen }: Props) {
    return (
        <>
            <GameProgress
                level={screen.level}
                current={screen.current}
                total={screen.total}
                correct={screen.correct}
                secondsLeft={screen.revealed ? null : screen.secondsLeft}
            />
            <Card
                word={screen.word}
                revealed={screen.revealed}
                onFlip={screen.onFlip}
            />
            {screen.revealed && (
                <ResponseChoices
                    onKnown={screen.onKnown}
                    onLearning={screen.onLearning}
                />
            )}
        </>
    );
}
