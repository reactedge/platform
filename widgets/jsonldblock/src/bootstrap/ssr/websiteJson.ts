import type { WebsiteContent } from "../config/ConfigSchema.ts";

export function websiteJson(content: WebsiteContent, siteUrl: string): string {
    const homepage = new URL(siteUrl).origin + "/";
    return JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": homepage + "#website",
        url: homepage,
        ...content,
    }).replace(/</g, "\\u003c");
}
