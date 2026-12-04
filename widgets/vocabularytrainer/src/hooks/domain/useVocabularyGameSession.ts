import { useCallback, useState } from 'react';
import { useCardRevealTimer } from '../ui/useCardRevealTimer.ts';

type GameSession = {
    readonly currentIndex: number;
    readonly correct: number;
    readonly revealed: boolean;
};

export function useVocabularyGameSession(
    cardsPerGame: number,
    revealAfterSeconds: number | null,
    wordReady: boolean,
    loadNext: () => void,
) {
    const [session, setSession] = useState<GameSession>({
        currentIndex: 0,
        correct: 0,
        revealed: false,
    });

    const start = useCallback(() => {
        setSession({ currentIndex: 0, correct: 0, revealed: false });
        loadNext();
    }, [loadNext]);
    const reveal = useCallback(() => {
        setSession((current) => ({ ...current, revealed: true }));
    }, []);
    const flip = useCallback(() => {
        setSession((current) => ({ ...current, revealed: !current.revealed }));
    }, []);
    const answer = useCallback((known: boolean) => {
        setSession((current) => ({
            currentIndex: current.currentIndex + 1,
            correct: current.correct + Number(known),
            revealed: false,
        }));
        if (session.currentIndex + 1 < cardsPerGame) loadNext();
    }, [cardsPerGame, loadNext, session.currentIndex]);

    const secondsLeft = useCardRevealTimer(
        wordReady && session.currentIndex < cardsPerGame && !session.revealed,
        revealAfterSeconds,
        reveal,
    );

    return { session, secondsLeft, start, flip, answer };
}
