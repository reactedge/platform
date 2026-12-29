import type {Evaluation} from "../../../services/evaluate.ts";
import {useTranslationState} from "../../../state/Translation/useTranslationState.ts";

export function Feedback({evaluation}: {evaluation: Evaluation}) {
    const {t} = useTranslationState();
    return (
        <section role="status" className="feedback">
            <h3>{evaluation.accepted ? t("Bien vu !") : t("À approfondir")}</h3>
            <p>{evaluation.feedback}</p>
            <strong>{t("Difficultés repérées")}</strong>
            <ul>
                {evaluation.painPoints.map((point, index) => <li key={index}>{point}</li>)}
            </ul>
        </section>
    );
}
