type Props = {
    onRetry: () => void;
};

export function ServiceUnavailable({ onRetry }: Props) {
    return (
        <section aria-live="polite" className="vocabularytrainer-outage">
            <span aria-hidden="true" className="vocabularytrainer-outage__avatar">
                ☁
            </span>
            <h3>Word service is taking a break</h3>
            <p>We can’t load the vocabulary right now. Try again in a moment.</p>
            <button onClick={onRetry} type="button">Try again</button>
        </section>
    );
}
