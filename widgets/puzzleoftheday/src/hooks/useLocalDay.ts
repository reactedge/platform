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
    window.addEventListener("pageshow", schedule);
    return () => {
        window.clearTimeout(timer);
        document.removeEventListener("visibilitychange", schedule);
        window.removeEventListener("pageshow", schedule);
    };
}

export function useLocalDay() {
    // Server rendering and initial hydration share the first example.
    return useSyncExternalStore(subscribe, () => localDay(new Date()), () => 0);
}
