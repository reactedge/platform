export type VocabularyWord = {
    english: string;
    french: string;
};

export function parseWords(input: unknown): VocabularyWord[] {
    if (!Array.isArray(input)) {
        throw new Error('Vocabulary service returned an invalid word list.');
    }

    return input.map((item, index) => {
        if (
            typeof item !== 'object' || item === null ||
            !('english' in item) || !('french' in item) ||
            typeof item.english !== 'string' ||
            typeof item.french !== 'string' ||
            !item.english.trim() || !item.french.trim()
        ) {
            throw new Error(`Vocabulary record ${index + 1} is invalid.`);
        }

        return {
            english: item.english.trim(),
            french: item.french.trim(),
        };
    });
}
