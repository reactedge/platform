import { useEffect, useState } from 'react';

export function useCardRevealTimer(
    enabled: boolean,
    revealAfterSeconds: number | null,
    onReveal: () => void,
) {
    const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

    useEffect(() => {
        if (!enabled || revealAfterSeconds === null) {
            setSecondsLeft(null);
            return;
        }

        setSecondsLeft(revealAfterSeconds);
        const revealTimer = window.setTimeout(onReveal, revealAfterSeconds * 1000);
        const countdown = window.setInterval(() => {
            setSecondsLeft((remaining) => remaining === null
                ? 0
                : Math.max(0, remaining - 1));
        }, 1000);

        return () => {
            window.clearTimeout(revealTimer);
            window.clearInterval(countdown);
        };
    }, [enabled, onReveal, revealAfterSeconds]);

    return secondsLeft;
}
