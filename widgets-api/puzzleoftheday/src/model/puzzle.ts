type Letter = 'A' | 'B' | 'C';

export type Puzzle = {
    lines: [string, string];
    choices: Record<Letter, string>;
    correct: Letter;
    feedback: string;
};

const puzzles: Puzzle[] = [
    {
        lines: ['Se mettre sur son', 'trente-et-un'],
        choices: {A: 'To get all dressed up', B: 'To arrive late', C: 'To make a toast'},
        correct: 'A',
        feedback: 'Correct! It means to get all dressed up.',
    },
    {
        lines: ['Donner sa langue', 'au chat'],
        choices: {A: 'To tell a secret', B: 'To give up guessing', C: 'To feed a cat'},
        correct: 'B',
        feedback: 'Correct! It means to give up guessing.',
    },
    {
        lines: ['Avoir le cœur', 'sur la main'],
        choices: {A: 'To be brave', B: 'To fall in love', C: 'To be generous'},
        correct: 'C',
        feedback: 'Correct! It means to be generous.',
    },
    {
        lines: ['Tomber dans', 'les pommes'],
        choices: {A: 'To go shopping', B: 'To faint', C: 'To pick apples'},
        correct: 'B',
        feedback: 'Correct! It means to faint.',
    },
];

const firstDay = Date.UTC(2026, 11, 23);

export function puzzleForDate(date: unknown): Puzzle | undefined {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    const timestamp = Date.parse(date);
    // Date.parse normalises some impossible dates into the next month.
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) return;

    const day = (timestamp - firstDay) / 86_400_000;
    return puzzles[((day % puzzles.length) + puzzles.length) % puzzles.length];
}
