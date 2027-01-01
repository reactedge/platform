import { z } from "zod";
import type { ResolvedWidgetConfig } from "../bootstrap/config/Config.ts";
import { parseContent } from "../bootstrap/config/ConfigSchema.ts";

type IdentityContent = ResolvedWidgetConfig["data"]["structured"]["initialContent"];

const recordSchema = z.object({
    id: z.string(),
    source: z.object({ format: z.literal("text"), content: z.string().max(100_000) }),
});

export async function requestSource(
    config: ResolvedWidgetConfig,
    signal: AbortSignal,
    content?: IdentityContent,
): Promise<IdentityContent> {
    const { structured } = config.data;
    const api = config.integrations.cmsblockApi.api.replace(/\/+$/, "");
    const url = `${api}/cmsblock/blocks/${structured.blockId}`;
    const response = await fetch(url, {
        signal,
        cache: "no-store",
        ...(content && {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                // The service requires a presentation template even for plain text.
                templateId: "editorial",
                source: { format: "text", content: JSON.stringify(content) },
            }),
        }),
    });

    if (response.status === 404 && !content) return structured.initialContent;
    if (!response.ok) throw new Error("Source request failed.");
    const record = recordSchema.parse(await response.json());
    if (record.id !== structured.blockId) throw new Error("Unexpected block identifier.");
    return parseContent(structured, JSON.parse(record.source.content));
}
