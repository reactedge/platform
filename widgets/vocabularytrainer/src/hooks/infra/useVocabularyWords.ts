import { useCallback, useEffect, useState } from 'react';
import { fetchRandomWord } from '../../services/vocabulary/fetchWords.ts';
import type { VocabularyWord } from '../../services/vocabulary/word.ts';
import type { VocabularyLevel } from '../../types/vocabularyLevel.ts';

export type VocabularyWordsState =
    | { readonly kind: 'loading' }
    | { readonly kind: 'unavailable' }
    | { readonly kind: 'ready'; readonly word: VocabularyWord };

export function useVocabularyWords(apiBaseUrl: string, level: VocabularyLevel | null) {
    const [requestId, setRequestId] = useState(0);
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState<VocabularyWordsState>({ kind: 'loading' });

    useEffect(() => {
        if (level === null) return;

        const controller = new AbortController();
        setState({ kind: 'loading' });
        fetchRandomWord(apiBaseUrl, level, controller.signal)
            .then((word) => {
                if (!controller.signal.aborted) setState({ kind: 'ready', word });
            })
            .catch(() => {
                if (!controller.signal.aborted) setState({ kind: 'unavailable' });
            });
        return () => controller.abort();
    }, [apiBaseUrl, attempt, level, requestId]);

    const loadNext = useCallback(() => {
        setState({ kind: 'loading' });
        setAttempt(0);
        setRequestId((value) => value + 1);
    }, []);
    const retry = useCallback(() => {
        setState({ kind: 'loading' });
        setAttempt((value) => value + 1);
    }, []);

    return { state, loadNext, retry };
}
