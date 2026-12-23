import {useTranslationState} from "../../../state/Translation/useTranslationState.ts";

type Props = {
    letters: string[];
    chosen: number[];
    select: (tile: number) => void;
    remove: (tile: number) => void;
};

export function Board({letters, chosen, select, remove}: Props) {
    const {t} = useTranslationState();
    return (
        <>
            <ol className="slots" aria-label={t("Your answer")} aria-live="polite">
                {letters.map((_, index) => {
                    const tile = chosen[index];
                    const letter = tile === undefined ? undefined : letters[tile];
                    return (
                        <li key={index}>
                            <button className="slot" type="button" disabled={tile === undefined}
                                aria-label={letter ? t("Remove %1", letter) : t("Empty slot %1", index + 1)}
                                onClick={() => tile !== undefined && remove(tile)}>{letter}</button>
                        </li>
                    );
                })}
            </ol>
            <ul className="bank" aria-label={t("Available letters")}>
                {letters.map((letter, tile) => (
                    <li key={tile}>
                        <button className="tile" type="button" disabled={chosen.includes(tile)} onClick={() => select(tile)}>
                            {letter}
                        </button>
                    </li>
                ))}
            </ul>
        </>
    );
}
