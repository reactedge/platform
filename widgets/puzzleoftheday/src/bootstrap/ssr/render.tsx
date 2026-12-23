import {renderToString} from "react-dom/server";
import {WidgetComponent} from "./WidgetComponent.tsx";

export function renderHtml(config: unknown): string {
    return renderToString(<WidgetComponent contract={config} />);
}
