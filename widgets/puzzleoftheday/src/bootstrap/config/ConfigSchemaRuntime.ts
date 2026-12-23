import {z} from "zod";

const baseUrl = z.string().trim()
    .regex(/^https?:\/\/[^/\\\s?#][^\\\s?#]*$/i, "Expected a public HTTP(S) base URL without query or fragment")
    .pipe(z.url()).transform(value => new URL(value))
    .refine(value => !value.username && !value.password, "Do not include credentials")
    .transform(value => value.href.replace(/\/+$/, ""));

export const SchemaRuntimeConfig = z.object({
    integrations: z.object({puzzleofthedayApi: z.object({baseUrl})}),
});

export type SchemaRuntimeConfig = z.infer<typeof SchemaRuntimeConfig>;

export function parseRuntimeConfig(input: unknown): SchemaRuntimeConfig {
    return SchemaRuntimeConfig.parse(input);
}
