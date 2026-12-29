import {z} from "zod";

export const WidgetConfigSchema = z.strictObject({
    data: z.object({title: z.string().trim().min(1)}),
    integration: z.object({requires: z.tuple([z.literal("listenintentApi")])}),
    translations: z.record(z.string(), z.string()).default({})
});

export type SchemaWidgetConfig = z.infer<typeof WidgetConfigSchema>;

export function parseConfig(input: unknown): SchemaWidgetConfig {
    return WidgetConfigSchema.parse(input);
}
