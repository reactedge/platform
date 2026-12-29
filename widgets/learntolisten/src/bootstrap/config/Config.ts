import type {WidgetActivity} from "@reactedge/framework/activity";
import {parseConfig, type SchemaWidgetConfig} from "./ConfigSchema.ts";
import {parseRuntimeConfig, type SchemaRuntimeConfig} from "./ConfigSchemaRuntime.ts";

export const WIDGET_ID = "learntolisten";
type PreviewWidgetConfig = Readonly<SchemaWidgetConfig & {integrations?: never}>;
export type ResolvedWidgetConfig = Readonly<SchemaWidgetConfig & SchemaRuntimeConfig>;
export type WidgetViewConfig = PreviewWidgetConfig | ResolvedWidgetConfig;

export function readPreviewConfig(contract: unknown): PreviewWidgetConfig {
    return Object.freeze(parseConfig(contract));
}

export function readWidgetConfig(contract: unknown, runtime: unknown, activity?: WidgetActivity): ResolvedWidgetConfig {
    try {
        const config = Object.freeze({...parseConfig(contract), ...parseRuntimeConfig(runtime)});
        activity?.log("bootstrap", "Config resolved", config);
        return config;
    } catch (error) {
        activity?.log("bootstrap", "Invalid configuration", error instanceof Error ? error.message : error, "error");
        throw error;
    }
}
