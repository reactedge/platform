import type {ReactNode} from "react";
import type {Puzzle} from "../../domain/daily.ts";
import {usePuzzle} from "../../hooks/usePuzzle.ts";
import {useTranslationState} from "../../state/Translation/useTranslationState.ts";
import {Board} from "./Game/Board.tsx";
import {Success} from "./Game/Success.tsx";

export function Game({puzzle, day, children}: {puzzle: Puzzle; day: number; children: ReactNode}) {
    const {t} = useTranslationState();
    const {letters, chosen, select, remove, status, undo, clear, hint, showHint, check} = usePuzzle(puzzle.word, day);
    const empty = chosen.length === 0;
    return (
        status === "solved" ? <Success puzzle={puzzle} /> : (
            <>
                {children}
                <section className="game" aria-label={t("Daily puzzle")}>
                    <p className="clue"><span>{t("English clue")}</span><strong>{t(puzzle.clue)}</strong></p>
                    <Board letters={letters} chosen={chosen} select={select} remove={remove} />
                    <nav className="actions" aria-label={t("Puzzle actions")}>
                        <button className="undo" type="button" disabled={empty} onClick={undo}>{t("Undo")}</button>
                        <button className="clear" type="button" disabled={empty} onClick={clear}>{t("Clear")}</button>
                        <button className="hint" type="button" aria-expanded={showHint} onClick={hint}>{t("Hint")}</button>
                    </nav>
                    {showHint && <p className="hint-text" role="status">{t(puzzle.hint)}</p>}
                    <button className="check" type="button" disabled={chosen.length !== letters.length} onClick={check}>
                        {t("Check answer")}
                    </button>
                    <p className="feedback" role="status">{status === "incorrect" && t("Not quite. Try again.")}</p>
                </section>
            </>
        )
    );
}
