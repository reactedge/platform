import type { PreviewProps, WebsiteProps } from "../../../api/types/ssr.js";
import { WidgetView } from "../view/WidgetView.tsx";

export function WidgetComponent({ contract }: PreviewProps) {
    return <WidgetView contract={contract} />;
}

export function WebsiteJsonLd({ contract, siteUrl }: WebsiteProps) {
    if (typeof siteUrl !== "string") throw new Error("Expected an HTTP(S) site origin.");
    return <WidgetView contract={contract} siteUrl={siteUrl} />;
}
