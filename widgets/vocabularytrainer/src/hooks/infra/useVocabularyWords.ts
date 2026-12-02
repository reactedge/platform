import { useCallback, useEffect, useState } from 'react';
import { fetchWords } from '../../services/vocabulary/fetchWords.ts';
import type { VocabularyWord } from '../../services/vocabulary/word.ts';

export type VocabularyWordsState =
    | { readonly kind: 'loading' }
    | { readonly kind: 'unavailable' }
    | { readonly kind: 'ready'; readonly words: VocabularyWord[] };

export function useVocabularyWords(apiBaseUrl: string) {
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState<VocabularyWordsState>({ kind: 'loading' });

    useEffect(() => {
        const controller = new AbortController();
        setState({ kind: 'loading' });
        fetchWords(apiBaseUrl, controller.signal)
            .then((words) => setState({ kind: 'ready', words }))
            .catch(() => {
                if (!controller.signal.aborted) setState({ kind: 'unavailable' });
            });
        return () => controller.abort();
    }, [apiBaseUrl, attempt]);

    const retry = useCallback(() => setAttempt((value) => value + 1), []);
    return { state, retry };
}
