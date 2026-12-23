import {useDailyPuzzle} from "../../hooks/useDailyPuzzle.ts";
import {useTranslationState} from "../../state/Translation/useTranslationState.ts";
import {PuzzleCard} from "./PuzzleCard.tsx";

type Props = {title: string; baseUrl: string | undefined; date: string | undefined};

export function DailyPuzzle({title, baseUrl, date}: Props) {
    const {t} = useTranslationState();
    const {request, retry} = useDailyPuzzle(baseUrl, date);
    return (
        <article className="puzzle" aria-label={t(title)}>
            <h2>{t(title)}</h2>
            {request.status === "loading" && <p className="loading" role="status">{t("Loading today’s puzzle…")}</p>}
            {request.status === "error" && (
                <section className="failure" aria-label={t("Puzzle unavailable")}>
                    <p role="alert">{t("Could not load today’s puzzle.")}</p>
                    <button className="retry" type="button" onClick={retry}>{t("Retry")}</button>
                </section>
            )}
            {request.status === "ready" && <PuzzleCard puzzle={request.puzzle} />}
        </article>
    );
}
