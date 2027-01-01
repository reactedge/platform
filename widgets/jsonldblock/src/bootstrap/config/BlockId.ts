import { z } from "zod";

export const BlockIdSchema = z.string({ error: "Set data.structured.blockId in the identity contract." })
    .regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/, "Invalid identity block identifier.");
