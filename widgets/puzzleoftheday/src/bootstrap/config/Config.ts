import type {WidgetActivity} from "@reactedge/framework/activity";
import {parseConfig} from "./ConfigSchema.ts";

export const WIDGET_ID = "puzzleoftheday";
export type WidgetConfig = Readonly<ReturnType<typeof parseConfig>>;

export function readPreviewConfig(contract: unknown): WidgetConfig {
    return Object.freeze(parseConfig(contract));
}

export function readWidgetConfig(contract: unknown, activity?: WidgetActivity): WidgetConfig {
    try {
        const config = readPreviewConfig(contract);
        activity?.log("bootstrap", "Config resolved", config);
        return config;
    } catch (error) {
        activity?.log("bootstrap", "Invalid puzzle configuration", error instanceof Error ? error.message : error, "error");
        throw error;
    }
}
