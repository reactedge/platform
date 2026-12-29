import {z} from "zod";

const baseUrl = z.url({protocol: /^https?$/})
    .refine(value => {
        const url = new URL(value);
        return !url.username && !url.password && !/[?#]/.test(value);
    })
    .transform(value => value.replace(/\/+$/, ""));

export const SchemaRuntimeConfig = z.object({
    integrations: z.object({listenintentApi: z.object({baseUrl})})
});

export type SchemaRuntimeConfig = z.infer<typeof SchemaRuntimeConfig>;

export function parseRuntimeConfig(input: unknown): SchemaRuntimeConfig {
    return SchemaRuntimeConfig.parse(input);
}
