import {useSyncExternalStore} from "react";
import {localDay} from "../domain/daily.ts";

function subscribe(refresh: () => void) {
    let timer: number;
    function schedule() {
        window.clearTimeout(timer);
        const now = new Date();
        const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        timer = window.setTimeout(schedule, midnight.getTime() - now.getTime());
        refresh();
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
        window.clearTimeout(timer);
        document.removeEventListener("visibilitychange", schedule);
    };
}

export function useLocalDay() {
    return useSyncExternalStore<number | null>(subscribe, () => localDay(new Date()), () => null);
}
