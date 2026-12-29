import type {WidgetViewConfig} from "../../bootstrap/config/Config.ts";
import {useExercise} from "../../hooks/useExercise.ts";
import {useTranslationState} from "../../state/Translation/useTranslationState.ts";
import {LevelPicker} from "./Exercise/LevelPicker.tsx";
import {StoryCard} from "./Exercise/StoryCard.tsx";
import {Answer} from "./Exercise/Answer.tsx";
import {Feedback} from "./Exercise/Feedback.tsx";

export function Exercise({config}: {config: WidgetViewConfig}) {
    const {t} = useTranslationState();
    const {index, story, level, changeLevel, nextStory, answer, edit, submit, result} = useExercise(config.integrations?.listenintentApi.baseUrl);
    const pending = result.status === "pending";
    const action = result.status === "error" ? "Réessayer" : "Analyser ma réponse";

    return (
        <form className="exercise" onSubmit={submit}>
            <header>
                <h2>{t(config.data.title)}</h2>
                <LevelPicker level={level} changeLevel={changeLevel} />
            </header>
            <StoryCard story={story} index={index} nextStory={nextStory} />
            <Answer level={level} story={story} answer={answer} edit={edit} pending={pending} />
            <footer>
                <small>{t("Réponse analysée par IA. Évitez les informations personnelles.")}</small>
                <button type="submit" disabled={!answer.trim() || pending}>
                    {pending ? t("Analyse en cours…") : t(action)}
                    <span aria-hidden="true">→</span>
                </button>
            </footer>
            {result.status === "error" && (
                <p role="alert">{t("Analyse indisponible. Réessayez dans un instant.")}</p>
            )}
            {result.status === "done" && <Feedback evaluation={result.evaluation} />}
        </form>
    );
}
