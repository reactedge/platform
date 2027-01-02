export function createAnalytics(enabled: boolean, attributes: Readonly<Record<string, string>>) {
    let active = false;
    const published = new Set<string>();

    function visit() {
        active = enabled;
    }

    function publish(event: string) {
        if (!active || typeof window === "undefined") return;
        try {
            const host = window as Window & {dataLayer?: Record<string, string>[]};
            (host.dataLayer ??= []).push({...attributes, event});
        } catch {
            // Host analytics failures must not interrupt the feature.
        }
    }

    function publishOnce(event: string) {
        if (!active || published.has(event)) return;
        published.add(event);
        publish(event);
    }

    return {visit, publish, publishOnce};
}
