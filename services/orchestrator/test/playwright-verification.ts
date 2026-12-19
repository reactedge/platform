import {checkbox} from "@inquirer/prompts";
import type {BuildWidgetRegistry} from "@reactedge/framework/contracts/buiild/BuildWidgetRegistry.ts";
import {testWidget} from "./test-widget.ts";

export async function runCiVerification(registry: BuildWidgetRegistry, requested: string[]) {
    const deployed = new Set(Object.entries(registry).map(([name, entry]) => entry.widget ?? name));
    if (!deployed.size) throw new Error("No deployed widgets in this store");

    const widgets = requested.length ? [...new Set(requested)] : await checkbox({
        message: `Select deployed widgets to test on ${process.env.SITEURL}`,
        required: true,
        choices: [...deployed],
    });
    for (const widget of widgets) {
        if (!deployed.has(widget) || !/^[a-zA-Z0-9_-]+$/.test(widget)) {
            throw new Error(`Invalid or undeployed widget: ${widget}`);
        }
    }

    const failed = widgets.filter(widget => !testWidget(widget));
    if (failed.length) throw new Error("Widget tests failed: " + failed.join(", "));
}
