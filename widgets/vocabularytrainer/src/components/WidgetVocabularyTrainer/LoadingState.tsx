import { VOCABULARY_LEVELS, type VocabularyLevel } from '../../types/vocabularyLevel.ts';

type Props = {
    title: string;
    description: string | undefined;
    level: VocabularyLevel;
};

export function LoadingState({ title, description, level }: Props) {
    return (
        <section
            aria-live="polite"
            className="vocabularytrainer-card vocabularytrainer-loading"
        >
            <header className="vocabularytrainer-loading__header">
                <h2>{title}</h2>
                {description && <p>{description}</p>}
            </header>
            <p className="vocabularytrainer-loading__message">Loading {VOCABULARY_LEVELS[level]} words…</p>
        </section>
    );
}
