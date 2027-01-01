import type { ReactElement } from "react";

export interface PreviewProps {
    contract: unknown;
    hostElement?: HTMLElement;
    runtime?: unknown;
    bootstrap?: unknown;
}

export interface WebsiteProps {
    contract: unknown;
    siteUrl: string;
}

export declare function WidgetComponent(props: PreviewProps): ReactElement;
export declare function WebsiteJsonLd(props: WebsiteProps): ReactElement;
