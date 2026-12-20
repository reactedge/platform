import type { ReactElement } from "react";

export interface PreviewProps {
    contract: unknown;
    hostElement?: HTMLElement;
    runtime: unknown;
    bootstrap?: { productData: { sku: string; name: string } | undefined };
}

export declare function WidgetComponent(props: PreviewProps): ReactElement;
