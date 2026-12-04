import { VOCABULARY_LEVELS, type VocabularyLevel } from '../../types/vocabularyLevel.ts';

type Props = {
    level: VocabularyLevel;
    current: number;
    total: number;
    correct: number;
    secondsLeft: number | null;
};

export function GameProgress({ level, current, total, correct, secondsLeft }: Props) {
    return (
        <section aria-label="Game progress" className="vocabularytrainer-progress">
            <p><strong>{VOCABULARY_LEVELS[level]}</strong></p>
            <p>Card <strong>{current}</strong> of {total}</p>
            <p>Known <strong>{correct}</strong></p>
            {secondsLeft !== null && (
                <p aria-live="off" className="vocabularytrainer-progress__timer">
                    Reveal in <strong>{secondsLeft}s</strong>
                </p>
            )}
        </section>
    );
}
