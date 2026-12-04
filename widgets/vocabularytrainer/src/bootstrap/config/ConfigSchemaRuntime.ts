import { z } from 'zod';

export const SchemaRuntimeConfig = z.object({
    integrations: z.object({
        vocabularytrainerApi: z.object({
            baseUrl: z.string().url(),
        }),
    }),
});

export type SchemaRuntimeConfig = z.infer<typeof SchemaRuntimeConfig>;

export function parseRuntimeConfig(input: unknown): SchemaRuntimeConfig {
    return SchemaRuntimeConfig.parse(input);
}
