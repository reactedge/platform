import type { ReactElement } from "react";

export interface PreviewProps {
    contract: unknown;
    runtime?: unknown;
}

export declare function WidgetComponent(props: PreviewProps): ReactElement;
