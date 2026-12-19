import {featureLabels, type WidgetConfig} from "../bootstrap/config/ConfigSchema";

export const palettes = {
    Woodland: ["#203e38", "#729684", "#e7d8b8", "#faf8ef"],
    Coast: ["#1e344d", "#427b98", "#aad6d5", "#f4f9fa"],
    Clay: ["#49312c", "#b95339", "#e7b687", "#fff4e8"],
    Heather: ["#342843", "#806595", "#dcafbc", "#f6f1fa"],
};

export const features = Object.keys(featureLabels) as (keyof typeof featureLabels)[];
export type Brief = {
    purpose: string;
    problem: string;
    palette: keyof typeof palettes | "Other";
    colours: string;
    extras: typeof features;
    hosting: boolean;
    code: boolean;
};

export const initial: Brief = {
    purpose: "", problem: "", palette: "Woodland", colours: "", extras: [], hosting: false, code: false,
};

type Rates = WidgetConfig["settings"];
export const money = (pence: number) => "£" + (pence / 100).toFixed(pence % 100 ? 2 : 0);
export const offered = (pounds: number, rates: Rates) => pounds * (100 - rates.discountPercent);

export function estimate(brief: Brief, rates: Rates) {
    const lines = [{label: "One-page static website", amount: rates.base}];
    if (brief.palette === "Other") lines.push({label: "Custom palette", amount: rates.customPalette});
    for (const id of brief.extras) lines.push({label: featureLabels[id], amount: rates.features[id]});
    if (brief.code) lines.push({label: "Source code access", amount: rates.sourceCode});
    const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
    const discount = subtotal * rates.discountPercent;
    const hosting = brief.hosting ? rates.annualHosting * 100 : 0;
    const total = subtotal * 100 - discount + hosting;
    const fee = rates.startFee * 100;
    return {lines, discount, hosting, total, fee, balance: total - fee};
}

export function summary(brief: Brief, config: WidgetConfig) {
    const {settings, data} = config;
    const {lines, discount, hosting, total, fee, balance} = estimate(brief, settings);
    const colours = brief.palette === "Other" ? brief.colours : palettes[brief.palette].join(" ");
    return [
        data.title, "Website estimate", "",
        "Purpose: " + brief.purpose, "Problem: " + brief.problem,
        "Palette: " + brief.palette + " — " + colours, "",
        ...lines.map(line => line.label + ": " + money(line.amount * 100)),
        "Build discount (" + settings.discountPercent + "%): −" + money(discount),
        hosting ? "Hosting: " + money(hosting) + "/year. " + data.hostingSpec : "Hosting excluded",
        brief.code ? "" : "Source code access excluded",
        "Total including any first year of hosting: " + money(total),
        "To start: " + money(fee) + ". Remaining: " + money(balance),
        refund(fee), data.termsUrl,
    ].join("\n");
}

export const refund = (fee: number) =>
    `If the site is unsuitable, we refund everything paid except ${money(fee)} for AI assistance and preview hosting.`;
