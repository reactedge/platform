import { readPreviewConfig, readWebsiteConfig } from "../config/Config.ts";
import { websiteJson } from "../ssr/websiteJson.ts";

export function WidgetView({ contract, siteUrl }: { contract: unknown; siteUrl?: string }) {
    const { data } = siteUrl === undefined ? readPreviewConfig(contract) : readWebsiteConfig(contract, siteUrl);
    const json = websiteJson(data.structured.initialContent, data.siteUrl);
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
