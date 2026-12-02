import type { WidgetConfig } from '../../bootstrap/config/Config.ts';
import type { VocabularyWord } from '../../services/vocabulary/word.ts';
import { useVocabularyGameSession } from './useVocabularyGameSession.ts';
import { useVocabularyWords } from '../infra/useVocabularyWords.ts';
import type { VocabularyTrainerScreen } from '../../types/vocabularyTrainerScreen.ts';

const EMPTY_WORDS: VocabularyWord[] = [];

type Props = {
    readonly apiBaseUrl: string;
    readonly game: WidgetConfig['game'];
};

export function useVocabularyTrainerController({
    apiBaseUrl,
    game,
}: Props): VocabularyTrainerScreen {
    const wordsQuery = useVocabularyWords(apiBaseUrl);
    const words = wordsQuery.state.kind === 'ready'
        ? wordsQuery.state.words
        : EMPTY_WORDS;
    const session = useVocabularyGameSession(
        words,
        game.cardsPerGame,
        game.revealAfterSeconds,
    );

    if (wordsQuery.state.kind === 'loading') {
        return { kind: 'loading' };
    }
    if (wordsQuery.state.kind === 'unavailable') {
        return { kind: 'unavailable', onRetry: wordsQuery.retry };
    }
    if (session.session === null) return { kind: 'loading' };
    if (session.activeWord === undefined) {
        const total = session.session.deck.length;
        return {
            kind: 'complete',
            correct: session.session.correct,
            total,
            onRestart: session.start,
        };
    }

    return {
        kind: 'playing',
        current: session.session.currentIndex + 1,
        total: session.session.deck.length,
        correct: session.session.correct,
        secondsLeft: session.secondsLeft,
        word: session.activeWord,
        revealed: session.session.revealed,
        onFlip: session.flip,
        onKnown: () => session.answer(true),
        onLearning: () => session.answer(false),
    };
}
