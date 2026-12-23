import {useState} from "react";
import {letters, type Letter, type Puzzle} from "../../domain/daily.ts";
import {useTranslationState} from "../../state/Translation/useTranslationState.ts";

export function PuzzleCard({title, puzzle}: {title: string; puzzle: Puzzle}) {
    const {t} = useTranslationState();
    const [selected, setSelected] = useState<Letter>();
    const correct = selected === puzzle.correct;
    const result = correct ? "correct" : "incorrect";
    const feedback = correct ? puzzle.feedback : "Not quite. Try again.";

    return (
        <article className="puzzle" aria-label={t(title)}>
            <h2>{t(title)}</h2>
            <p className="idiom" lang="fr">
                <span>{t(puzzle.lines[0])}</span>{" "}<span>{t(puzzle.lines[1])}</span>
            </p>
            <p className="question">{t("What does it mean?")}</p>
            <ol className="choices">
                {letters.map(letter => (
                    <li key={letter}>
                        <button type="button" disabled={correct} onClick={() => setSelected(letter)}
                            data-result={selected === letter ? result : undefined}>
                            <span className="prefix">{letter}.</span>{" "}<span className="answer">{t(puzzle.choices[letter])}</span>
                        </button>
                    </li>
                ))}
            </ol>
            <p className="feedback" role="status">{t(selected ? feedback : "Reply with A, B or C")}</p>
        </article>
    );
}
