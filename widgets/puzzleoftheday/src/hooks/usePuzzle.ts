import {useState} from "react";
import {WIDGET_ID} from "../bootstrap/config/Config.ts";
import {puzzle} from "../domain/daily.ts";

const storageKey = `reactedge:${WIDGET_ID}:solved`;

function isComplete(identity: string) {
    try {
        return localStorage.getItem(storageKey) === identity;
    } catch {
        return false;
    }
}

function remember(identity: string) {
    try {
        localStorage.setItem(storageKey, identity);
    } catch {
        // Storage is optional. The current game can still finish.
    }
}

export function usePuzzle(day: number | null) {
    const {letters, word} = puzzle;
    const identity = `${day}:${word}`;
    const [status, setStatus] = useState<"playing" | "incorrect" | "solved">(
        () => day !== null && isComplete(identity) ? "solved" : "playing",
    );
    const [chosen, setChosen] = useState<number[]>([]);
    const [showHint, setShowHint] = useState(false);

    function change(next: number[]) {
        setChosen(next);
        setStatus("playing");
    }

    function check() {
        if (chosen.map(i => letters[i]).join("") !== word) {
            setStatus("incorrect");
            return;
        }
        if (day !== null) remember(identity);
        setStatus("solved");
    }

    return {
        status, letters, chosen, showHint, check,
        select: (tile: number) => change([...chosen, tile]),
        remove: (tile: number) => change(chosen.filter(i => i !== tile)),
        clear: () => change([]),
        undo: () => change(chosen.slice(0, -1)),
        hint: () => setShowHint(!showHint),
    };
}
