import type { PreviewProps } from "../../../api/types/ssr.js";
import { WIDGET_ID } from "../config/Config.ts";
import { WidgetView } from "../view/WidgetView.tsx";

export function WidgetComponent({ contract, runtime, bootstrap = { productData: undefined } }: PreviewProps) {
    return (
        <section className={`reactedge-${WIDGET_ID}`}>
            <WidgetView contract={contract} runtime={runtime} bootstrapData={bootstrap} />
        </section>
    );
}
