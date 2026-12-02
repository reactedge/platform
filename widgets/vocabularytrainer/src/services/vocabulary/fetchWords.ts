import { parseWords } from './word.ts';
import type { VocabularyWord } from './word.ts';

export async function fetchWords(
    baseUrl: string,
    signal: AbortSignal,
): Promise<VocabularyWord[]> {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/words`, { signal });

    if (!response.ok) {
        throw new Error(`Vocabulary service returned HTTP ${response.status}.`);
    }

    const words = parseWords(await response.json());
    if (words.length === 0) {
        throw new Error('Vocabulary service returned no words.');
    }

    return words;
}
