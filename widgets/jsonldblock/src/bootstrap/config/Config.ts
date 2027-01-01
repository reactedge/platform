import type { WidgetActivity } from "@reactedge/framework/activity";
import { parseConfig, siteOrigin, WebsiteContractSchema, type SchemaWidgetConfig } from "./ConfigSchema.ts";
import { parseRuntimeConfig, type SchemaRuntimeConfig } from "./ConfigSchemaRuntime.ts";

export const WIDGET_ID = "jsonldblock";
export type ResolvedWidgetConfig = Readonly<SchemaWidgetConfig & SchemaRuntimeConfig>;

export function readPreviewConfig(contract: unknown) {
    return Object.freeze(parseConfig(contract));
}

export function readWebsiteConfig(contract: unknown, siteUrl: string) {
    const { data } = WebsiteContractSchema.parse(contract);
    return Object.freeze({ data: { ...data, siteUrl: siteOrigin.parse(siteUrl) } });
}

export function readWidgetConfig(contract: unknown, runtime: unknown, activity?: WidgetActivity): ResolvedWidgetConfig {
    try {
        const config = Object.freeze({ ...parseConfig(contract), ...parseRuntimeConfig(runtime) });
        activity?.log("bootstrap", "Config resolved", config);
        return config;
    } catch (error) {
        activity?.log("bootstrap", "Invalid widget configuration", error instanceof Error ? error.message : error, "error");
        throw error;
    }
}
