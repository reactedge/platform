import type { VocabularyWord } from '../../services/vocabulary/word.ts';

type Props = {
    word: VocabularyWord;
    revealed: boolean;
    onFlip: () => void;
};

export function Card({ word, revealed, onFlip }: Props) {
    return (
        <button
            aria-label={revealed ? 'Hide translation' : 'Reveal translation'}
            aria-pressed={revealed}
            className="vocabularytrainer-card"
            onClick={onFlip}
            type="button"
        >
            <span className="vocabularytrainer-card__eyebrow">
                {revealed ? 'French translation' : 'English word'}
            </span>
            <span className="vocabularytrainer-card__word">
                {revealed ? word.french : word.english}
            </span>
            <span className="vocabularytrainer-card__hint">
                {revealed ? 'Tap to hide' : 'Tap to reveal'}
            </span>
        </button>
    );
}
