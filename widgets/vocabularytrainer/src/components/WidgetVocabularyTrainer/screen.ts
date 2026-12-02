import type { VocabularyWord } from '../../services/vocabulary/word.ts';

export type VocabularyTrainerScreen =
    | { readonly kind: 'loading' }
    | { readonly kind: 'unavailable'; readonly onRetry: () => void }
    | {
        readonly kind: 'complete';
        readonly correct: number;
        readonly total: number;
        readonly onRestart: () => void;
    }
    | {
        readonly kind: 'playing';
        readonly current: number;
        readonly total: number;
        readonly correct: number;
        readonly secondsLeft: number | null;
        readonly word: VocabularyWord;
        readonly revealed: boolean;
        readonly onFlip: () => void;
        readonly onKnown: () => void;
        readonly onLearning: () => void;
    };
