import type { ReactElement } from "react";

export interface PreviewProps {
    contract: unknown;
    hostElement?: HTMLElement;
}

export declare function WidgetComponent(props: PreviewProps): ReactElement;
