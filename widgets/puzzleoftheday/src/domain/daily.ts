export const letters = ["A", "B", "C"] as const;
export type Letter = typeof letters[number];

export type Puzzle = {
    lines: [string, string];
    choices: Record<Letter, string>;
    correct: Letter;
    feedback: string;
};

export const puzzles: Puzzle[] = [
    {
        lines: ["Se mettre sur son", "trente-et-un"],
        choices: {A: "To get all dressed up", B: "To arrive late", C: "To make a toast"},
        correct: "A",
        feedback: "Correct! It means to get all dressed up.",
    },
    {
        lines: ["Donner sa langue", "au chat"],
        choices: {A: "To tell a secret", B: "To give up guessing", C: "To feed a cat"},
        correct: "B",
        feedback: "Correct! It means to give up guessing.",
    },
    {
        lines: ["Avoir le cœur", "sur la main"],
        choices: {A: "To be brave", B: "To fall in love", C: "To be generous"},
        correct: "C",
        feedback: "Correct! It means to be generous.",
    },
    {
        lines: ["Tomber dans", "les pommes"],
        choices: {A: "To go shopping", B: "To faint", C: "To pick apples"},
        correct: "B",
        feedback: "Correct! It means to faint.",
    },
];

const firstDay = Date.UTC(2026, 11, 23);

export function localDay(date: Date): number {
    // Count calendar dates, including days when the clocks change.
    const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    return (today - firstDay) / 86_400_000;
}

export function puzzleForDay(day: number): Puzzle {
    const index = ((day % puzzles.length) + puzzles.length) % puzzles.length;
    return puzzles[index]!;
}
