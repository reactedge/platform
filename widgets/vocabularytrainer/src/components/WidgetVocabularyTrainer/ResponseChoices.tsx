type Props = {
    onKnown: () => void;
    onLearning: () => void;
};

export function ResponseChoices({ onKnown, onLearning }: Props) {
    return (
        <section aria-label="How well did you know this word?"
            className="vocabularytrainer-choices">
            <button className="vocabularytrainer-choices__known"
                onClick={onKnown} type="button">
                I knew it
            </button>
            <button className="vocabularytrainer-choices__learning"
                onClick={onLearning} type="button">
                I’m learning it
            </button>
        </section>
    );
}
