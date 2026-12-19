import type {BuildWidgetRegistry} from "@reactedge/framework/contracts/buiild/BuildWidgetRegistry.ts";
import {testWidget} from "./test-widget.ts";

export function selectTests(registry: BuildWidgetRegistry, requested: string[]) {
    const deployed = new Set(Object.entries(registry).map(([name, entry]) => entry.widget ?? name));
    const names = requested.length ? [...new Set(requested)] : [...deployed];
    if (!names.length) throw new Error("No deployed widgets in this store");
    for (const name of names) {
        if (!/^[a-zA-Z0-9_-]+$/.test(name) || !deployed.has(name)) {
            throw new Error(`Invalid or undeployed widget: ${name}`);
        }
    }
    return names;
}

export function runCiVerification(widgets: string[], siteUrl: string) {
    const failed = widgets.filter(widget => !testWidget(widget, siteUrl));
    if (failed.length) throw new Error("Widget tests failed: " + failed.join(", "));
}
