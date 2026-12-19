import {integrationTemplate} from "./design";
import {featureLabels, type WidgetConfig} from "../bootstrap/config/ConfigSchema";

export const palettes = {
    Woodland: ["#203e38", "#729684", "#e7d8b8", "#faf8ef"],
    Coast: ["#1e344d", "#427b98", "#aad6d5", "#f4f9fa"],
    Clay: ["#49312c", "#b95339", "#e7b687", "#fff4e8"],
    Heather: ["#342843", "#806595", "#dcafbc", "#f6f1fa"],
};

export const features = Object.keys(featureLabels) as (keyof typeof featureLabels)[];
export type Brief = {
    email: string;
    domain: string;
    confirmed: boolean;
    purpose: string;
    problem: string;
    designPrompt: string;
    integrationPrompt?: string;
    palette: keyof typeof palettes | "Other";
    colours: string;
    extras: typeof features;
    hosting: boolean;
    code: boolean;
};

export const initial: Brief = {
    designPrompt: "",
    email: "", domain: "", confirmed: false, purpose: "", problem: "", palette: "Woodland", colours: "", extras: [], hosting: false, code: false,
};

export function widgetPrompt(brief: Brief) {
    if (!brief.extras.length) return "Keep the site static. No ReactEdge widgets selected.";
    const selected = brief.extras.map(id => featureLabels[id]).join(", ");
    return `Selected widgets: ${selected}.\n\n${brief.integrationPrompt?.trim() || integrationTemplate}`;
}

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

export function paletteText(brief: Brief) {
    return brief.palette === "Other" ? brief.colours : palettes[brief.palette].join(" ");
}

export const domainNotice = "I confirm this domain is already registered, I control it and I checked the spelling. Hosting charges are non-refundable for errors in the domain I supply. Statutory rights are unaffected.";

export const refund = (fee: number) =>
    `If the site is unsuitable, we refund payments except ${money(fee)} for AI assistance and preview hosting, subject to the domain terms and statutory rights.`;

export const statuses = {
    pending: "Under approval",
    approved: "Approved",
    building: "Paid · Building your website",
    blocked: "Paid · Build needs attention",
    ready: "Built · Awaiting human deployment",
    delivered: "Delivered",
};

export type ProjectRecord = {
    id: string;
    created: string;
    status: keyof typeof statuses;
    brief: Brief;
    config: WidgetConfig;
    due: number;
};
