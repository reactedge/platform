import {z} from "zod";

const text = z.string().trim().min(1);
const word = text.normalize().toUpperCase()
    .regex(/^[A-ZÀÂÆÇÉÈÊËÎÏÔŒÙÛÜŸ]{3,8}$/u, "Expected 3 to 8 French letters")
    .refine(value => new Set(value).size > 1, "The word must be possible to scramble");

const puzzleSchema = z.object({word, clue: text, hint: text});
export type Puzzle = z.infer<typeof puzzleSchema>;

export function parsePuzzle(input: unknown): Puzzle {
    return puzzleSchema.parse(input);
}

export async function fetchPuzzle(baseUrl: string, date: string, signal: AbortSignal): Promise<Puzzle> {
    const url = new URL(`${baseUrl}/puzzle`);
    url.searchParams.set("date", date);
    const response = await fetch(url.href, {signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)])});
    if (!response.ok) throw new Error(`Puzzle service returned HTTP ${response.status}`);
    return parsePuzzle(await response.json());
}

export const DAY_MS = 86_400_000;

// Convert calendar fields, not elapsed local hours, so DST never skips a word.
export function localDay(date: Date): number {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}


export function scramble(word: string, day: number): string[] {
    const letters = [...word];
    // Seed Fisher–Yates by calendar day for a stable order across reloads.
    let seed = day;
    for (let i = letters.length - 1; i > 0; i--) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const j = Math.floor(seed / 2 ** 32 * (i + 1));
        [letters[i], letters[j]] = [letters[j]!, letters[i]!];
    }
    // A one-place rotation always changes a word with two distinct letters.
    if (letters.join("") === word) letters.push(letters.shift()!);
    return letters;
}
