import { z } from "zod";

export const BlockIdSchema = z.string({ error: "Set data.structured.blockId in the website contract." })
    .regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/, "Invalid website block identifier.");
