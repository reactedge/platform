import { VOCABULARY_LEVELS, type VocabularyLevel } from '../../types/vocabularyLevel.ts';

type Props = {
    readonly onSelectLevel: (level: VocabularyLevel) => void;
};

const levels = Object.keys(VOCABULARY_LEVELS) as VocabularyLevel[];

export function LevelSelection({ onSelectLevel }: Props) {
    return (
        <section aria-label="Difficulty" className="vocabularytrainer-levels">
            <h3>Choose your level</h3>
            <ul className="vocabularytrainer-levels__options">
                {levels.map((level) => (
                    <li key={level}>
                        <button onClick={() => onSelectLevel(level)} type="button">
                            {VOCABULARY_LEVELS[level]}
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
