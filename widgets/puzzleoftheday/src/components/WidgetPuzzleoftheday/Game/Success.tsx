import type {Puzzle} from "../../../domain/daily.ts";
import {useTranslationState} from "../../../state/Translation/useTranslationState.ts";

export function Success({puzzle}: {puzzle: Puzzle}) {
    const {t} = useTranslationState();
    return (
        <section className="success" role="status">
            <h3>{t("Bravo!")}</h3>
            <p className="solution"><strong lang="fr">{puzzle.word}</strong><span>{t(puzzle.clue)}</span></p>
            <p>{t("Come back tomorrow for a new puzzle.")}</p>
        </section>
    );
}
