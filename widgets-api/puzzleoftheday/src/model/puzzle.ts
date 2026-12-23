import puzzles from './puzzles.json' with {type: 'json'};

export type Puzzle = {word: string; clue: string; hint: string};

export function puzzleForDate(date: unknown): Puzzle | undefined {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    const timestamp = Date.parse(date);
    // Date.parse normalises some impossible dates into the next month.
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) return;

    const day = timestamp / 86_400_000;
    return puzzles[((day % puzzles.length) + puzzles.length) % puzzles.length];
}
