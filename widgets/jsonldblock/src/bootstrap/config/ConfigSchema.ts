import { z } from "zod";
import { BlockIdSchema } from "./BlockId.ts";

export const WebsiteContentSchema = z.strictObject({
    name: z.string().trim().min(1).max(200),
    description: z.string().trim().min(1).max(2000).optional(),
    inLanguage: z.string().trim().min(1).max(64).optional(),
});

const fieldSchema = z.strictObject({
    key: WebsiteContentSchema.keyof(),
    label: z.string().trim().min(1).max(150),
    type: z.enum(["text", "textarea"]),
});

type Fields = { fields: z.infer<typeof fieldSchema>[] };
export type WebsiteContent = z.infer<typeof WebsiteContentSchema>;

function matchesFields({ fields }: Fields, content: WebsiteContent) {
    const keys = new Set(fields.map(field => field.key));
    return keys.size === fields.length && keys.size === Object.keys(content).length &&
        fields.every(({ key }) => content[key] !== undefined);
}

export function parseContent(structured: Fields, input: unknown): WebsiteContent {
    const content = WebsiteContentSchema.parse(input);
    if (!matchesFields(structured, content)) throw new Error("Content must match the declared website fields.");
    return content;
}

const structuredSchema = z.strictObject({
    blockId: BlockIdSchema,
    templateId: z.literal("website"),
    fields: z.array(fieldSchema).min(1).max(3),
    initialContent: WebsiteContentSchema,
}).refine(value => matchesFields(value, value.initialContent), {
    path: ["initialContent"], message: "Content must match the unique website fields.",
});

export const siteOrigin = z.url({ protocol: /^https?$/ }).refine(value => {
    const url = new URL(value);
    return url.href === url.origin + "/";
}, "Expected an HTTP(S) site origin.");

// Hosts using the standalone SSR component supply the origin separately.
export const WebsiteContractSchema = z.object({
    data: z.object({ structured: structuredSchema }),
});

export const WidgetConfigSchema = z.object({
    data: WebsiteContractSchema.shape.data.extend({ siteUrl: siteOrigin }),
    integration: z.object({ requires: z.tuple([z.literal("cmsblockApi")]) }),
});

export type SchemaWidgetConfig = z.infer<typeof WidgetConfigSchema>;

export function parseConfig(input: unknown): SchemaWidgetConfig {
    return WidgetConfigSchema.parse(input);
}
