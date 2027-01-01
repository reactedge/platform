import type { PreviewProps, WebsiteProps } from "../../../api/types/ssr.js";
import { WidgetView } from "../view/WidgetView.tsx";

export function WidgetComponent({ contract }: PreviewProps) {
    return <WidgetView contract={contract} />;
}

export function WebsiteJsonLd({ contract, siteUrl }: WebsiteProps) {
    return <WidgetView contract={contract} siteUrl={siteUrl} />;
}
