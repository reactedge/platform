type Props = {
    current: number;
    total: number;
    correct: number;
    secondsLeft: number | null;
};

export function GameProgress({ current, total, correct, secondsLeft }: Props) {
    return (
        <section aria-label="Game progress" className="vocabularytrainer-progress">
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
