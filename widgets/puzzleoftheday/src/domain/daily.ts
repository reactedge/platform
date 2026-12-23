import {z} from "zod";

export const letters = ["A", "B", "C"] as const;
export type Letter = typeof letters[number];

const text = z.string().trim().min(1);
const puzzleSchema = z.strictObject({
    lines: z.tuple([text, text]),
    choices: z.strictObject({A: text, B: text, C: text}),
    correct: z.enum(letters),
    feedback: text,
});

export type Puzzle = z.infer<typeof puzzleSchema>;

export function parsePuzzle(input: unknown): Puzzle {
    return puzzleSchema.parse(input);
}

export function localDay(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

export async function fetchPuzzle(baseUrl: string, date: string, signal: AbortSignal): Promise<Puzzle> {
    const url = new URL(`${baseUrl}/puzzle`);
    url.searchParams.set("date", date);
    const response = await fetch(url.href, {signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)])});
    if (!response.ok) throw new Error(`Puzzle service returned HTTP ${response.status}`);
    return parsePuzzle(await response.json());
}
