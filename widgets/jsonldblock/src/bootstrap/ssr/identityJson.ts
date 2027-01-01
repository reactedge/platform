import type { IdentityContent, SchemaWidgetConfig } from "../config/ConfigSchema.ts";

function identity(data: SchemaWidgetConfig["data"], content: IdentityContent) {
    if ("title" in content) {
        const { title, description, image } = content;
        return { "@type": "WebPage", name: title, description, ...(image && { image }) };
    }
    if ("url" in content) {
        const { name, url, email, logo } = content;
        return {
            "@type": "Organization",
            "@id": new URL("#organization", url).href,
            name, url, email,
            ...(logo && { logo }),
        };
    }
    if (!("siteUrl" in data)) throw new Error("Missing website origin.");
    const homepage = new URL(data.siteUrl).origin + "/";
    return { "@type": "WebSite", "@id": homepage + "#website", url: homepage, ...content };
}

export function identityJson(data: SchemaWidgetConfig["data"], content = data.structured.initialContent): string {
    return JSON.stringify({
        "@context": "https://schema.org",
        ...identity(data, content),
    }).replace(/</g, "\\u003c");
}
