import {useDailyPuzzle} from "../../hooks/useDailyPuzzle.ts";
import {useTranslationState} from "../../state/Translation/useTranslationState.ts";
import {Game} from "./Game.tsx";

type Props = {baseUrl: string | undefined; date: string | undefined; day: number | null};

export function DailyPuzzle({baseUrl, date, day}: Props) {
    const {t} = useTranslationState();
    const {request, retry} = useDailyPuzzle(baseUrl, date);
    const instructions = <p className="instructions">{t("Arrange the letters to match the clue.")}</p>;
    return (
        <>
            {request.status === "loading" && (
                <>
                    {instructions}
                    <p className="loading" role="status">{t("Loading today’s puzzle…")}</p>
                </>
            )}
            {request.status === "error" && (
                <section className="failure">
                    <p role="alert">{t("Could not load today’s puzzle.")}</p>
                    <button className="retry" type="button" onClick={retry}>{t("Retry")}</button>
                </section>
            )}
            {request.status === "ready" && day !== null && <Game puzzle={request.puzzle} day={day}>{instructions}</Game>}
        </>
    );
}
