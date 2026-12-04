export type VocabularyWord = {
    readonly english: string;
    readonly french: string;
};

export const RANK_CUTOFF_BY_LEVEL = {
    beginner: 250,
    intermediate: 600,
    advanced: Infinity,
} as const;

export type VocabularyLevel = keyof typeof RANK_CUTOFF_BY_LEVEL;

export function isVocabularyLevel(value: unknown): value is VocabularyLevel {
    return typeof value === 'string' && Object.hasOwn(RANK_CUTOFF_BY_LEVEL, value);
}

export type VocabularyDataErrorCode = 'unreadable' | 'invalid' | 'empty';

export class VocabularyDataError extends Error {
    constructor(
        readonly code: VocabularyDataErrorCode,
        message: string,
        options?: ErrorOptions,
    ) {
        super(message, options);
        this.name = 'VocabularyDataError';
    }
}
