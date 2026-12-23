import {z} from "zod";

const text = z.string().trim().min(1);

export const WidgetConfigSchema = z.strictObject({
    data: z.strictObject({title: text}),
    integration: z.strictObject({requires: z.tuple([z.literal("puzzleofthedayApi")])}),
    translations: z.record(z.string(), text).optional(),
});

export type WidgetConfig = z.infer<typeof WidgetConfigSchema>;

export function parseConfig(input: unknown): WidgetConfig {
    return WidgetConfigSchema.parse(input);
}
