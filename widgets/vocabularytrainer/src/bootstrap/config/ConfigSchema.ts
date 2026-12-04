import { z } from 'zod';

export const WidgetConfigSchema = z.object({
    data: z.object({
        title: z.string(),
        description: z.string().optional(),
    }),
    game: z.object({
        cardsPerGame: z.number().int().positive(),
        revealAfterSeconds: z.number().int().positive().nullable(),
    }),
    integration: z.object({
        requires: z.array(z.literal('vocabularytrainerApi')),
    }),
}).strict();

export type SchemaWidgetConfig = z.infer<typeof WidgetConfigSchema>;

export function parseConfig(input: unknown): SchemaWidgetConfig {
    return WidgetConfigSchema.parse(input);
}
