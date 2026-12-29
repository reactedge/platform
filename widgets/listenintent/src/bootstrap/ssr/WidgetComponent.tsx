import type {PreviewProps} from "../../../api/types/ssr.js";
import {WidgetView} from "../view/WidgetView.tsx";

export function WidgetComponent({contract}: PreviewProps) {
    return <WidgetView contract={contract} />;
}
