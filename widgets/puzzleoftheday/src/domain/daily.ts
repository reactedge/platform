export const puzzle = {
    word: "BATEAU",
    clue: "Boat",
    hint: "The word ends with eau, the French word for water.",
    letters: [..."BUETAA"],
};

export const DAY_MS = 86_400_000;

// Calendar fields keep the same day identifier across daylight saving changes.
export function localDay(date: Date): number {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}
