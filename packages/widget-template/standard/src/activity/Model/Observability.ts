type FeatureEvent = "feature-seen" | "feature-complete" | "feature-failed";

export function bindVisit(
    host: HTMLElement | null | undefined,
    eventName: string,
    onVisit: () => void,
) {
    function handleVisit(event: Event) {
        if (event.target === host) onVisit();
    }

    host?.addEventListener(eventName, handleVisit);
    return () => host?.removeEventListener(eventName, handleVisit);
}

function newId() {
    try {
        return globalThis.crypto?.randomUUID?.();
    } catch {
        return undefined;
    }
}

export function createObservability(journeyUrl: string | undefined) {
    let correlationId: string | undefined;
    let submissionId: string | undefined;
    let sequence = 0;
    let pending = false;

    async function report(event: FeatureEvent) {
        if (!journeyUrl || !correlationId) return;
        try {
            await fetch(journeyUrl, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({event, correlationId, sequence: ++sequence}),
                credentials: "omit",
                referrerPolicy: "no-referrer",
                keepalive: true,
            });
        } catch {
            // Telemetry must never block or retry the underlying request.
        }
    }

    function visit() {
        if (!journeyUrl || correlationId) return;
        correlationId = newId();
        void report("feature-seen");
    }

    function resetSubmission() {
        submissionId = undefined;
    }

    function submissionUrl(endpoint: string, base: string) {
        if (!correlationId) return endpoint;
        submissionId ??= newId();
        if (!submissionId) return endpoint;
        try {
            const url = new URL(endpoint, base);
            url.searchParams.set("correlationId", correlationId);
            url.searchParams.set("submissionId", submissionId);
            pending = true;
            return url.href;
        } catch {
            return endpoint;
        }
    }

    function finish(event: "feature-complete" | "feature-failed") {
        if (!pending) return;
        pending = false;
        void report(event);
    }

    return {
        visit,
        active: () => Boolean(correlationId),
        resetSubmission,
        submissionUrl,
        complete: () => finish("feature-complete"),
        failed: () => finish("feature-failed"),
    };
}
