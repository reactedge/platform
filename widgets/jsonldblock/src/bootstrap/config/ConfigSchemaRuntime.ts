import { z } from "zod";

const apiUrl = z.url({ protocol: /^https?$/ }).refine(value => {
    const url = new URL(value);
    return !url.username && !url.password && !url.search && !url.hash;
}, "Expected a CMS API base URL.");

export const SchemaRuntimeConfig = z.object({
    integrations: z.object({
        cmsblockApi: z.object({ api: apiUrl }),
    }),
});

export type SchemaRuntimeConfig = z.infer<typeof SchemaRuntimeConfig>;

export function parseRuntimeConfig(input: unknown): SchemaRuntimeConfig {
    return SchemaRuntimeConfig.parse(input);
}
