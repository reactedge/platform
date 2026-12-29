import type {Level} from "../../../services/evaluate.ts";
import type {Story} from "../../../stories.ts";
import {useTranslationState} from "../../../state/Translation/useTranslationState.ts";

type Props = {level: Level; story: Story; answer: string; edit: (value: string) => void; pending: boolean};

const prompts = {
    beginner: "Quelle est la principale difficulté ?",
    intermediate: "Décrivez les difficultés avec vos propres mots.",
    advanced: "Posez une question ouverte pour explorer la difficulté sans proposer de solution."
};

export function Answer({level, story, answer, edit, pending}: Props) {
    const {t} = useTranslationState();
    return (
        <fieldset className="answer" disabled={pending}>
            <legend>{t(prompts[level])}</legend>
            {level === "beginner" ? story.choices.map(choice => (
                <label key={choice}>
                    <input type="radio" name="answer" value={choice} checked={answer === choice} onChange={() => edit(choice)} />
                    {choice}
                </label>
            )) : (
                <label>
                    <textarea
                        aria-label={t("Votre réponse")} value={answer} required maxLength={600} rows={3}
                        placeholder={t("Écrivez votre réponse en français…")} onChange={event => edit(event.target.value)}
                    />
                    <small>{answer.length} / 600</small>
                </label>
            )}
        </fieldset>
    );
}
