import { z } from "zod";
import { BlockIdSchema } from "./BlockId.ts";

const title = z.string().trim().min(1).max(200);
const publicUrl = z.string().trim().max(2048).pipe(z.url({ protocol: /^https?$/ })).refine(value => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return !url.username && !url.password;
}, "Expected a public HTTP(S) URL.");

const description = z.string().trim().min(1).max(2000);
const optionalImage = z.union([z.literal(""), publicUrl]);
const rootRelativePath = z.string().max(2048).regex(/^\/(?!\/)\S+$/);
const pageImage = z.string().regex(/^[^\\\p{Cc}]*$/u).pipe(z.union([optionalImage, rootRelativePath]));

export const WebsiteContentSchema = z.strictObject({
    name: title,
    description: description.optional(),
    inLanguage: z.string().trim().min(1).max(64).optional(),
});

const OrganizationContentSchema = z.strictObject({
    name: title,
    url: publicUrl,
    logo: optionalImage,
    email: z.string().trim().max(254).pipe(z.email()),
});

const WebPageContentSchema = z.strictObject({
    title,
    description,
    image: pageImage,
});

const contentSchemas = {
    website: WebsiteContentSchema,
    organization: OrganizationContentSchema,
    webpage: WebPageContentSchema,
};

const fieldSchema = z.strictObject({
    key: z.union([WebsiteContentSchema.keyof(), OrganizationContentSchema.keyof(), WebPageContentSchema.keyof()]),
    label: z.string().trim().min(1).max(150),
    type: z.enum(["text", "textarea"]),
});

type Fields = { fields: z.infer<typeof fieldSchema>[] };
export type IdentityContent = z.infer<(typeof contentSchemas)[keyof typeof contentSchemas]>;

function matchesFields({ fields }: Fields, content: Record<string, string | undefined>) {
    const keys = new Set(fields.map(field => field.key));
    return keys.size === fields.length && keys.size === Object.keys(content).length &&
        fields.every(({ key }) => content[key] !== undefined);
}

export function parseContent(structured: SchemaWidgetConfig["data"]["structured"], input: unknown): IdentityContent {
    const schema = contentSchemas[structured.templateId];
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

const webpage = block.extend({
    templateId: z.literal("webpage"),
    initialContent: WebPageContentSchema,
}).refine(matchesInitialContent, fieldIssue);

export const siteOrigin = publicUrl.refine(value => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return url.href === url.origin + "/";
}, "Expected an HTTP(S) site origin.");

// Hosts using the standalone SSR component supply the origin separately.
export const WebsiteContractSchema = z.object({
    data: z.object({ structured: website, title: title.default("Website identity") }),
});

export const WidgetConfigSchema = z.object({
    data: z.union([
        WebsiteContractSchema.shape.data.extend({ siteUrl: siteOrigin }),
        z.object({ structured: organization, title: title.default("Organisation identity") }),
        z.object({ structured: webpage, title: title.default("Page metadata") }),
    ]),
    settings: z.object({ colour: z.string().optional() }).optional(),
    integration: z.object({ requires: z.tuple([z.literal("cmsblockApi")]) }),
});

export type SchemaWidgetConfig = z.infer<typeof WidgetConfigSchema>;

export function parseConfig(input: unknown): SchemaWidgetConfig {
    return WidgetConfigSchema.parse(input);
}
