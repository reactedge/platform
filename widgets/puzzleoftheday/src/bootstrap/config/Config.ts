import type {WidgetActivity} from "@reactedge/framework/activity";
import {parseConfig, type WidgetConfig as Contract} from "./ConfigSchema.ts";
import {parseRuntimeConfig, type SchemaRuntimeConfig} from "./ConfigSchemaRuntime.ts";

export const WIDGET_ID = "puzzleoftheday";
export type PreviewWidgetConfig = Readonly<Contract & {integrations?: never}>;
export type ResolvedWidgetConfig = Readonly<Contract & SchemaRuntimeConfig>;
export type WidgetConfig = PreviewWidgetConfig | ResolvedWidgetConfig;

export function readPreviewConfig(contract: unknown): PreviewWidgetConfig {
    return Object.freeze(parseConfig(contract));
}

export function readWidgetConfig(contract: unknown, runtime: unknown, activity?: WidgetActivity): ResolvedWidgetConfig {
    try {
        const widget = parseConfig(contract);
        const {integrations} = parseRuntimeConfig(runtime);
        const config = Object.freeze({...widget, integrations});
        activity?.log("bootstrap", "Config resolved", config);
        return config;
    } catch (error) {
        activity?.log("bootstrap", "Invalid puzzle configuration", error instanceof Error ? error.message : error, "error");
        throw error;
    }
}
