import {useEffect, useState} from "react";
import {fetchPuzzle, type Puzzle} from "../domain/daily.ts";

type RequestState = {status: "loading"} | {status: "error"} | {status: "ready"; puzzle: Puzzle};

export function useDailyPuzzle(baseUrl: string | undefined, date: string | undefined) {
    const [request, setRequest] = useState<RequestState>({status: "loading"});
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!baseUrl || !date) return;
        const controller = new AbortController();
        const {signal} = controller;
        fetchPuzzle(baseUrl, date, signal).then(
            puzzle => { if (!signal.aborted) setRequest({status: "ready", puzzle}); },
            () => { if (!signal.aborted) setRequest({status: "error"}); },
        );
        return () => controller.abort();
    }, [baseUrl, date, attempt]);

    function retry() {
        setRequest({status: "loading"});
        setAttempt(count => count + 1);
    }

    return {request, retry};
}
