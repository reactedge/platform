import { useCallback, useEffect, useState } from 'react';
import type { VocabularyWord } from '../../services/vocabulary/word.ts';
import { createGameDeck } from '../../components/WidgetVocabularyTrainer/gameDeck.ts';
import { useCardRevealTimer } from '../ui/useCardRevealTimer.ts';

type GameSession = {
    readonly deck: VocabularyWord[];
    readonly currentIndex: number;
    readonly correct: number;
    readonly revealed: boolean;
};

export function useVocabularyGameSession(
    words: VocabularyWord[],
    cardsPerGame: number,
    revealAfterSeconds: number | null,
) {
    const [session, setSession] = useState<GameSession | null>(null);

    const start = useCallback(() => {
        if (words.length === 0) return;
        setSession({
            deck: createGameDeck(words, cardsPerGame),
            currentIndex: 0,
            correct: 0,
            revealed: false,
        });
    }, [cardsPerGame, words]);

    useEffect(() => start(), [start]);

    const reveal = useCallback(() => {
        setSession((current) => current
            ? { ...current, revealed: true }
            : current);
    }, []);
    const flip = useCallback(() => {
        setSession((current) => current
            ? { ...current, revealed: !current.revealed }
            : current);
    }, []);
    const answer = useCallback((known: boolean) => {
        setSession((current) => current
            ? {
                ...current,
                currentIndex: current.currentIndex + 1,
                correct: current.correct + Number(known),
                revealed: false,
            }
            : current);
    }, []);

    const activeWord = session?.deck[session.currentIndex];
    const secondsLeft = useCardRevealTimer(
        session !== null && activeWord !== undefined && !session.revealed,
        revealAfterSeconds,
        reveal,
    );

    return {
        session,
        activeWord,
        secondsLeft,
        start,
        flip,
        answer,
    };
}
