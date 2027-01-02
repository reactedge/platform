import { readPreviewConfig, readWebsiteConfig } from "../config/Config.ts";
import { identityJson } from "../ssr/identityJson.ts";

export function WidgetView({ contract, siteUrl }: { contract: unknown; siteUrl?: string }) {
    const { data } = siteUrl === undefined ? readPreviewConfig(contract) : readWebsiteConfig(contract, siteUrl);
    const json = identityJson(data);
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
