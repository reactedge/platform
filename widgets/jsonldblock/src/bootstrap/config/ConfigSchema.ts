import { z } from "zod";
import { BlockIdSchema } from "./BlockId.ts";

const name = z.string().trim().min(1).max(200);
const publicUrl = z.string().trim().max(2048).pipe(z.url({ protocol: /^https?$/ })).refine(value => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return !url.username && !url.password;
}, "Expected a public HTTP(S) URL.");

export const WebsiteContentSchema = z.strictObject({
    name,
    description: z.string().trim().min(1).max(2000).optional(),
    inLanguage: z.string().trim().min(1).max(64).optional(),
});

const OrganizationContentSchema = z.strictObject({
    name,
    url: publicUrl,
    logo: z.union([z.literal(""), publicUrl]),
    email: z.string().trim().max(254).pipe(z.email()),
});

const fieldSchema = z.strictObject({
    key: z.union([WebsiteContentSchema.keyof(), OrganizationContentSchema.keyof()]),
    label: z.string().trim().min(1).max(150),
    type: z.enum(["text", "textarea"]),
});

type Fields = { fields: z.infer<typeof fieldSchema>[] };
export type IdentityContent = z.infer<typeof WebsiteContentSchema> | z.infer<typeof OrganizationContentSchema>;

function matchesFields({ fields }: Fields, content: Record<string, string | undefined>) {
    const keys = new Set(fields.map(field => field.key));
    return keys.size === fields.length && keys.size === Object.keys(content).length &&
        fields.every(({ key }) => content[key] !== undefined);
}

export function parseContent(structured: SchemaWidgetConfig["data"]["structured"], input: unknown): IdentityContent {
    const schema = structured.templateId === "website" ? WebsiteContentSchema : OrganizationContentSchema;
    const content = schema.parse(input);
    if (!matchesFields(structured, content)) throw new Error("Content must match the declared identity fields.");
    return content;
}

const block = z.strictObject({
    blockId: BlockIdSchema,
    fields: z.array(fieldSchema).min(1).max(4),
});

function matchesInitialContent(value: Fields & { initialContent: IdentityContent }) {
    return matchesFields(value, value.initialContent);
}
const fieldIssue = { path: ["initialContent"], message: "Content must match the unique identity fields." };

const website = block.extend({
    templateId: z.literal("website"),
    initialContent: WebsiteContentSchema,
}).refine(matchesInitialContent, fieldIssue);

const organization = block.extend({
    templateId: z.literal("organization"),
    initialContent: OrganizationContentSchema,
}).refine(matchesInitialContent, fieldIssue);

export const siteOrigin = publicUrl.refine(value => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return url.href === url.origin + "/";
}, "Expected an HTTP(S) site origin.");

const title = z.string().trim().min(1).max(200);

// Hosts using the standalone SSR component supply the origin separately.
export const WebsiteContractSchema = z.object({
    data: z.object({ structured: website, title: title.default("Website identity") }),
});

export const WidgetConfigSchema = z.object({
    data: z.union([
        WebsiteContractSchema.shape.data.extend({ siteUrl: siteOrigin }),
        z.object({ structured: organization, title: title.default("Organisation identity") }),
    ]),
    settings: z.object({ colour: z.string().optional() }).optional(),
    integration: z.object({ requires: z.tuple([z.literal("cmsblockApi")]) }),
});

export type SchemaWidgetConfig = z.infer<typeof WidgetConfigSchema>;

export function parseConfig(input: unknown): SchemaWidgetConfig {
    return WidgetConfigSchema.parse(input);
}
