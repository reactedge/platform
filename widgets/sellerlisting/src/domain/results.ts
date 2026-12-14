import {z} from "zod";

const label = z.string().trim().min(1);

const sellerSchema = z.object({
    id: label,
    name: label,
    category: label,
    categories: z.array(label).optional(),
    description: z.string().optional(),
    website: z.httpUrl().optional().catch(undefined),
    distance: z.number().nonnegative().nullish(),
}).transform(({category, categories, ...seller}) => ({
    ...seller,
    specialities: [...new Set([category, ...(categories ?? [])])],
}));

export const resultsSchema = z.object({
    sellers: z.array(sellerSchema).refine(rows => new Set(rows.map(row => row.id)).size === rows.length),
});

export type Seller = z.output<typeof sellerSchema>;
