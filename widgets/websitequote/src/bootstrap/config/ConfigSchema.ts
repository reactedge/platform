import { z } from "zod";

export const featureLabels = {
    usp: "Unique selling points (USP)",
    banner: "Promotional banner",
    regionmap: "Region map",
    googlereviews: "Google reviews",
    contactus: "Contact form",
};

const price = z.number().int().positive().max(1000000);
const settings = z.strictObject({
    base: price,
    discountPercent: z.number().int().min(0).max(99),
    startFee: price,
    customPalette: price,
    sourceCode: price,
    annualHosting: price,
    features: z.record(z.enum(Object.keys(featureLabels) as (keyof typeof featureLabels)[]), price),
}).refine(s => s.startFee * 100 <= s.base * (100 - s.discountPercent), {
    message: "The starting payment cannot exceed the discounted base price",
});

export const WidgetConfigSchema = z.strictObject({
    data: z.strictObject({
        title: z.string().trim().min(1),
        hostingSpec: z.string().trim().min(1),
        termsUrl: z.url({protocol: /^https$/}).optional(),
    }),
    settings,
});

export type WidgetConfig = z.infer<typeof WidgetConfigSchema>;
export const parseConfig = (input: unknown) => WidgetConfigSchema.parse(input);
