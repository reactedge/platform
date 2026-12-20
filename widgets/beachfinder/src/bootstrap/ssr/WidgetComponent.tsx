import type { PreviewProps } from "../../../api/types/ssr.js";
import { WIDGET_ID } from "../config/Config.ts";
import { WidgetView } from "../view/WidgetView.tsx";

export function WidgetComponent({ contract }: PreviewProps) {
    return (
        <div className={`reactedge-${WIDGET_ID}`}>
            <WidgetView contract={contract} />
        </div>
    );
}
