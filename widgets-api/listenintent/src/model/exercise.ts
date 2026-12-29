import {z} from 'zod';

const text = z.string().max(600).trim().min(1);
const story = z.string().max(1200).refine(value => {
    const lines = value.split(/\r?\n/);
    return lines.length >= 3 && lines.length <= 5 && lines.every(line => line.trim().length > 0);
});

export const exerciseSchema = z.strictObject({
    level: z.enum(['beginner', 'intermediate', 'advanced']),
    story,
    answer: text
});

export const evaluationSchema = z.strictObject({
    painPoints: z.array(text).min(1).max(3),
    feedback: text,
    accepted: z.boolean()
});

export type Exercise = z.infer<typeof exerciseSchema>;
export type Evaluation = z.infer<typeof evaluationSchema>;
