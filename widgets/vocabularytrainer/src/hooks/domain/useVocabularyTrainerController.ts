import { useState } from 'react';
import type { WidgetConfig } from '../../bootstrap/config/Config.ts';
import { useVocabularyGameSession } from './useVocabularyGameSession.ts';
import { useVocabularyWords } from '../infra/useVocabularyWords.ts';
import type { VocabularyTrainerScreen } from '../../types/vocabularyTrainerScreen.ts';
import type { VocabularyLevel } from '../../types/vocabularyLevel.ts';

type Props = {
    readonly apiBaseUrl: string;
    readonly game: WidgetConfig['game'];
};

export function useVocabularyTrainerController({
    apiBaseUrl,
    game,
}: Props): VocabularyTrainerScreen {
    const [level, setLevel] = useState<VocabularyLevel | null>(null);
    const wordsQuery = useVocabularyWords(apiBaseUrl, level);
    const session = useVocabularyGameSession(
        game.cardsPerGame,
        game.revealAfterSeconds,
        level !== null && wordsQuery.state.kind === 'ready',
        wordsQuery.loadNext,
    );

    if (level === null) {
        return {
            kind: 'select-level',
            onSelectLevel: (selectedLevel) => {
                session.start();
                setLevel(selectedLevel);
            },
        };
    }
    if (wordsQuery.state.kind === 'loading') {
        return { kind: 'loading', level };
    }
    if (wordsQuery.state.kind === 'unavailable') {
        return { kind: 'unavailable', onRetry: wordsQuery.retry };
    }
    if (session.session.currentIndex >= game.cardsPerGame) {
        return {
            kind: 'complete',
            level,
            correct: session.session.correct,
            total: game.cardsPerGame,
            onRestart: () => setLevel(null),
        };
    }

    return {
        kind: 'playing',
        level,
        current: session.session.currentIndex + 1,
        total: game.cardsPerGame,
        correct: session.session.correct,
        secondsLeft: session.secondsLeft,
        word: wordsQuery.state.word,
        revealed: session.session.revealed,
        onFlip: session.flip,
        onKnown: () => session.answer(true),
        onLearning: () => session.answer(false),
    };
}
