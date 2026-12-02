type Props = {
    correct: number;
    total: number;
    onRestart: () => void;
};

export function GameSummary({ correct, total, onRestart }: Props) {
    return (
        <section aria-live="polite" className="vocabularytrainer-summary">
            <p className="vocabularytrainer-summary__score">
                {correct} / {total}
            </p>
            <p>words you knew</p>
            <button onClick={onRestart} type="button">
                Play again
            </button>
        </section>
    );
}
