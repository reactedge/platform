import {useState} from "react";
import type {WidgetConfig} from "../../bootstrap/config/Config.ts";
import {useTranslationState} from "../../state/Translation/useTranslationState.ts";

const choices = [
    {letter: "A", answer: "To get all dressed up"},
    {letter: "B", answer: "To arrive late"},
    {letter: "C", answer: "To make a toast"},
];

export function PuzzleCard({config}: {config: WidgetConfig}) {
    const {t} = useTranslationState();
    const [selected, setSelected] = useState<string>();
    const correct = selected === "A";
    const result = correct ? "correct" : "incorrect";
    const feedback = correct ? "Correct! It means to get all dressed up." : "Not quite. Try again.";
    const title = t(config.data.title);

    return (
        <article className="puzzle" aria-label={title}>
            <h2>{title}</h2>
            <p className="idiom" lang="fr">
                <span>{t("Se mettre sur son")}</span>{" "}<span>{t("trente-et-un")}</span>
            </p>
            <p className="question">{t("What does it mean?")}</p>
            <ol className="choices">
                {choices.map(({letter, answer}) => (
                    <li key={letter}>
                        <button type="button" disabled={correct} onClick={() => setSelected(letter)}
                            data-result={selected === letter ? result : undefined}>
                            <span className="prefix">{letter}.</span>{" "}<span className="answer">{t(answer)}</span>
                        </button>
                    </li>
                ))}
            </ol>
            <p className="feedback" role="status">{t(selected ? feedback : "Reply with A, B or C")}</p>
        </article>
    );
}
