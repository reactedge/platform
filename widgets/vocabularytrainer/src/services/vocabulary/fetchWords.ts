import { parseWord } from './word.ts';
import type { VocabularyWord } from './word.ts';
import type { VocabularyLevel } from '../../types/vocabularyLevel.ts';

export async function fetchRandomWord(
    baseUrl: string,
    level: VocabularyLevel,
    signal: AbortSignal,
): Promise<VocabularyWord> {
    const response = await fetch(
        `${baseUrl.replace(/\/$/, '')}/v2/words/random?level=${level}`,
        { signal },
    );

    if (!response.ok) {
        throw new Error(`Vocabulary service returned HTTP ${response.status}.`);
    }

    return parseWord(await response.json());
}
