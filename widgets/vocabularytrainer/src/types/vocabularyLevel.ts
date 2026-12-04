export const VOCABULARY_LEVELS = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
} as const;

export type VocabularyLevel = keyof typeof VOCABULARY_LEVELS;
