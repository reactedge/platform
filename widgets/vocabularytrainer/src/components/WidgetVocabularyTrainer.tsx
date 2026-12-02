import { useCallback, useEffect, useState } from 'react';
import type { WidgetConfig } from '../bootstrap/config/Config.ts';
import { useSystemState } from '../state/System/useSystemState.ts';
import { fetchWords } from '../services/vocabulary/fetchWords.ts';
import type { VocabularyWord } from '../services/vocabulary/word.ts';
import { Card } from './WidgetVocabularyTrainer/Card.tsx';
import { GameProgress } from './WidgetVocabularyTrainer/GameProgress.tsx';
import { GameSummary } from './WidgetVocabularyTrainer/GameSummary.tsx';
import { LoadingState } from './WidgetVocabularyTrainer/LoadingState.tsx';
import { ResponseChoices } from './WidgetVocabularyTrainer/ResponseChoices.tsx';
import { ServiceUnavailable } from './WidgetVocabularyTrainer/ServiceUnavailable.tsx';
import { createGameDeck } from './WidgetVocabularyTrainer/gameDeck.ts';

type Props = { config: WidgetConfig };

export function WidgetVocabularyTrainer({ config }: Props) {
    const { vocabularyApiBaseUrl } = useSystemState();
    const [words, setWords] = useState<VocabularyWord[]>([]);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [retry, setRetry] = useState(0);
    const [deck, setDeck] = useState<VocabularyWord[]>([]);
    const [current, setCurrent] = useState(0);
    const [correct, setCorrect] = useState(0);
    const [revealed, setRevealed] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setFailed(false);
        fetchWords(vocabularyApiBaseUrl, controller.signal)
            .then((loadedWords) => {
                setWords(loadedWords);
                setDeck(createGameDeck(loadedWords, config.game.cardsPerGame));
                setCurrent(0);
                setCorrect(0);
                setRevealed(false);
            })
            .catch(() => {
                if (!controller.signal.aborted) setFailed(true);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [config.game.cardsPerGame, retry, vocabularyApiBaseUrl]);

    const revealSeconds = config.game.revealAfterSeconds;
    useEffect(() => {
        if (revealed || revealSeconds === null || deck.length === 0) return;
        setSecondsLeft(revealSeconds);
        const revealTimer = window.setTimeout(() => setRevealed(true), revealSeconds * 1000);
        const countdown = window.setInterval(() => {
            setSecondsLeft((remaining) => remaining === null
                ? 0
                : Math.max(0, remaining - 1));
        }, 1000);
        return () => {
            window.clearTimeout(revealTimer);
            window.clearInterval(countdown);
        };
    }, [current, deck.length, revealSeconds, revealed]);

    const restart = useCallback(() => {
        setDeck(createGameDeck(words, config.game.cardsPerGame));
        setCurrent(0);
        setCorrect(0);
        setRevealed(false);
    }, [config.game.cardsPerGame, words]);

    const answer = (knewIt: boolean) => {
        if (knewIt) setCorrect((score) => score + 1);
        setRevealed(false);
        setSecondsLeft(null);
        setCurrent((index) => index + 1);
    };

    if (loading) return <section className="vocabularytrainer"><LoadingState /></section>;
    if (failed) {
        return (
            <section className="vocabularytrainer">
                <ServiceUnavailable onRetry={() => setRetry((attempt) => attempt + 1)} />
            </section>
        );
    }

    const isComplete = current >= deck.length;
    if (isComplete) {
        return (
            <section aria-label={config.data.title} className="vocabularytrainer">
                <header className="vocabularytrainer__header">
                    <h2>{config.data.title}</h2>
                </header>
                <GameSummary correct={correct} total={deck.length} onRestart={restart} />
            </section>
        );
    }

    const activeWord = deck[current];
    if (!activeWord) return <section className="vocabularytrainer"><LoadingState /></section>;

    return (
        <section aria-label={config.data.title} className="vocabularytrainer">
            <header className="vocabularytrainer__header">
                <h2>{config.data.title}</h2>
                <p>Build your French vocabulary, one word at a time.</p>
            </header>
            <GameProgress current={current + 1} total={deck.length}
                correct={correct} secondsLeft={revealed ? null : secondsLeft} />
            <Card word={activeWord} revealed={revealed}
                onFlip={() => setRevealed((value) => !value)} />
            {revealed && (
                <ResponseChoices onKnown={() => answer(true)}
                    onLearning={() => answer(false)} />
            )}
        </section>
    );
}
