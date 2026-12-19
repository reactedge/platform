import {designLimit} from "../../../widgets/websitequote/src/domain/design";
import {resolveNs} from "node:dns/promises";
import {parse} from "tldts";
import {z} from "zod";
import {readFileSync} from "node:fs";
import {parseConfig} from "../../../widgets/websitequote/src/bootstrap/config/ConfigSchema";
import {features, palettes, type Brief} from "../../../widgets/websitequote/src/domain/quote";

export * from "../../../widgets/websitequote/src/domain/quote";
const defaults = new URL("../../../widgets/websitequote/public/default.json", import.meta.url);
export const contract = parseConfig(JSON.parse(readFileSync(process.env.QUOTE_CONTRACT || defaults, "utf8")));

export class Problem extends Error {
    constructor(message: string, readonly status = 400) { super(message); }
}

const text = (max: number) => z.string().trim().min(1).max(max);
const schema = z.strictObject({
    email: z.email().max(254),
    purpose: text(180),
    problem: text(1000),
    designPrompt: text(designLimit),
    integrationPrompt: z.string().trim().max(designLimit).optional(),
    palette: z.enum([...Object.keys(palettes), "Other"]),
    colours: z.string().trim().max(250),
    extras: z.array(z.enum(features)).max(features.length).refine(ids => new Set(ids).size === ids.length),
    hosting: z.boolean(),
    domain: z.string().max(253).trim().toLowerCase(),
    confirmed: z.boolean(),
    code: z.boolean(),
});

export async function registration(domain: string) {
    const info = parse(domain);
    if (!info.isIcann || info.domain !== domain || !/^[a-z0-9.-]+$/.test(domain)) return false;
    return resolveNs(domain).then(records => records.length > 0, () => false);
}

export async function validate(input: unknown, registered = registration): Promise<Brief> {
    const result = schema.safeParse(input);
    if (!result.success) throw new Problem("Check your email and project answers.");
    const brief = result.data as Brief;
    if (!brief.extras.length) delete brief.integrationPrompt;
    if (brief.palette !== "Other") brief.colours = "";
    else if (!brief.colours) throw new Problem("Provide your custom colours.");
    if (!brief.hosting) return {...brief, domain: "", confirmed: false};
    if (!brief.confirmed || !await registered(brief.domain)) {
        throw new Problem("Check the registered domain and its nameservers, then confirm the spelling.");
    }
    return brief;
}
