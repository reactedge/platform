export type VocabularyWord = {
    english: string;
    french: string;
};

export function parseWord(input: unknown): VocabularyWord {
    if (
        typeof input !== 'object' || input === null ||
        !('english' in input) || !('french' in input) ||
        typeof input.english !== 'string' ||
        typeof input.french !== 'string' ||
        !input.english.trim() || !input.french.trim()
    ) {
        throw new Error('Vocabulary service returned an invalid word.');
    }

    return {
        english: input.english.trim(),
        french: input.french.trim(),
    };
}
